#!/usr/bin/env python3
"""批量检查项目所有依赖的最新版本。

从 build.gradle 解析依赖声明，从 gradle.properties 读取当前版本，
然后查询 Modrinth/CurseForge/Maven 获取最新兼容版本。

用法:
  python3 check_all.py [--project-dir PATH] [--mc VERSION] [--json]

示例:
  python3 check_all.py
  python3 check_all.py --project-dir /path/to/project
  python3 check_all.py --json
"""

import argparse
import json
import os
import re
import sys
import time
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET

from cf_api import LOADER_TYPES, RELEASE_TYPES, MissingApiKey, auth_headers
from cf_api import files_url as cf_files_url
from cf_api import get_api_key, pick_newest
from check_maven import extract_latest, extract_versions, is_prerelease

# 默认值，可被 --mc / --loader 覆盖（main() 优先从项目文件自动推断）
MC_VERSION = "1.20.1"
LOADER = "forge"
INCLUDE_PRERELEASE = False
REQUEST_DELAY = 0.3  # 请求间隔，避免触发限流

_GRADLE_COMMENT_RE = re.compile(
    r"//[^\n]*|/\*[\s\S]*?\*/|\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'"
)


def strip_gradle_comments(text):
    """移除 Gradle // 与 /* ... */ 注释，保留字符串字面量与换行。"""

    def _repl(m):
        tok = m.group(0)
        if tok.startswith(('"', "'")):
            return tok
        return re.sub(r"[^\n]", " ", tok)

    return _GRADLE_COMMENT_RE.sub(_repl, text)


def detect_project_target(props, build_gradle_path):
    """从 gradle.properties 与 build.gradle(.kts) 推断 MC 版本与加载器。"""
    mc = props.get("minecraft_version", "").strip()
    if not mc or "${" in mc:
        mc = None

    loader = None
    if build_gradle_path and os.path.exists(build_gradle_path):
        with open(build_gradle_path, encoding="utf-8", errors="replace") as f:
            bg = strip_gradle_comments(f.read())
        plugins = {
            "forge": r"(?:net\.minecraftforge\.gradle|net\.neoforged\.moddev\.legacyforge)",
            "neoforge": r"net\.neoforged\.(?:moddev|gradle\.userdev)",
            "fabric": r"(?:net\.fabricmc\.)?fabric-loom",
            "quilt": r"org\.quiltmc\.loom",
        }
        matches = [name for name, pattern in plugins.items() if re.search(rf"['\"]{pattern}['\"]", bg)]
        if not matches:
            matches = [
                name for name, coordinate in (
                    ("forge", "net.minecraftforge:forge:"),
                    ("neoforge", "net.neoforged:neoforge:"),
                    ("fabric", "net.fabricmc:fabric-loader:"),
                    ("quilt", "org.quiltmc:quilt-loader:"),
                ) if coordinate in bg
            ]
        if len(matches) == 1:
            loader = matches[0]
    return mc, loader

# Modrinth maven 支持的 loader 后缀。若版本表达式以这些后缀结尾（如 "${ver}-neoforge"），
# 输出时也给新版本附上同样的后缀，避免让人误以为该后缀可以删去。
# 详见 SKILL.md "Modrinth 的 -<loader> 后缀" 段。
MODRINTH_LOADER_SUFFIXES = ("-neoforge", "-forge", "-fabric", "-quilt")
_LOADER_DECORATION_RE = re.compile(
    r"(-neoforge|-forge|-fabric|-quilt)(?:,\d+(?:\.\d+)*)?$", re.I
)


# ─── 网络请求 ───

# 批量跑 40+ 依赖时偶发限流/瞬断很常见。以前这类错误被静默吞成 None，
# 最后只报一句"查询失败"，无法区分"网络抖了一下"和"这个源根本查不了"，
# 只能人工逐个重查。现在统一重试，并把最后一次失败原因记下来。
HTTP_RETRIES = 3
HTTP_BACKOFF = 1.5

# 记录每次查询失败的原因，键是 URL。供输出层解释"查询失败"到底是什么失败。
LAST_HTTP_ERROR = {}

# 单条依赖查询的结论：("skip"|"fail", 原因)。每查一条前由调度层清空。
# skip 表示这个源本来就查不了（本地仓库等），不该计入失败。
LAST_QUERY_REASON = {}


def _http_get(url, parse, extra_headers=None):
    headers = {"User-Agent": "winefoxs-spellbooks/1.0"}
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(url, headers=headers)
    last = None
    for attempt in range(HTTP_RETRIES):
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                LAST_HTTP_ERROR.pop(url, None)
                return parse(resp.read())
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
            # 4xx（除 429）是确定性错误，重试没意义
            if e.code != 429 and 400 <= e.code < 500:
                break
        except urllib.error.URLError as e:
            last = f"网络错误: {e.reason}"
        except (json.JSONDecodeError, ET.ParseError) as e:
            last = f"响应解析失败: {type(e).__name__}"
            break
        if attempt < HTTP_RETRIES - 1:
            time.sleep(HTTP_BACKOFF * (attempt + 1))
    LAST_HTTP_ERROR[url] = last or "未知错误"
    return None


def http_get_json(url, extra_headers=None):
    return _http_get(url, json.loads, extra_headers)


def http_get_xml(url):
    return _http_get(url, ET.fromstring)


# ─── 解析项目文件 ───


def parse_properties(path):
    """解析 gradle.properties 为 dict。"""
    props = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                key, _, val = line.partition("=")
                props[key.strip()] = val.strip()
    return props


def resolve_expr(expr, props):
    """将 ${var} 表达式替换为实际值。"""

    def replacer(m):
        key = m.group(1)
        return props.get(key, m.group(0))

    return re.sub(r"\$\{(\w+)}", replacer, expr)


def extract_prop_keys(expr):
    """从表达式提取所有属性键名。"""
    return re.findall(r"\$\{(\w+)}", expr)


def find_version_prop_key(version_expr, props):
    """找出版本表达式中真正代表"版本号"的属性键。
    排除 minecraft_version 等非版本属性。"""
    skip = {
        "minecraft_version",
        "minecraft_version_range",
        "neo_version",
        "neo_version_range",
        "loader_version_range",
        "mod_id",
        "mod_name",
        "mod_version",
        "mod_group_id",
    }
    keys = extract_prop_keys(version_expr)
    for k in keys:
        if k not in skip:
            return k
    return None


def parse_dependencies(build_gradle_path, props):
    """从 build.gradle(.kts) 提取依赖声明（兼容 Groovy/Kotlin、单双引号及 fg.deobf）。
    自动忽略注释行；对 local (blank:*) 与动态未解析表达式返回标记条目。"""
    deps = []
    with open(build_gradle_path, encoding="utf-8", errors="replace") as f:
        content = strip_gradle_comments(f.read())

    dep_pattern = re.compile(
        r'\b(?:implementation|compileOnly|runtimeOnly|annotationProcessor|minecraft)\s*'
        r'(?:\(\s*|\s+)(?:fg\.deobf\s*\(\s*)?(["\'])([^"\']+)\1'
    )

    for m in dep_pattern.finditer(content):
        coord = m.group(2).strip()

        if coord.startswith("blank:"):
            parts = coord.split(":", 2)
            artifact = parts[1] if len(parts) >= 2 else coord
            ver = parts[2] if len(parts) >= 3 else ""
            deps.append(
                {
                    "source": "local",
                    "group": "blank",
                    "artifact": artifact,
                    "version_expr": ver,
                    "prop_key": None,
                    "compare_version": ver,
                    "display_version": resolve_expr(ver, props),
                    "_skip_reason": "local flatDir dependency",
                }
            )
            continue

        if coord.startswith("maven.modrinth:"):
            # maven.modrinth:slug:version_expr
            parts = coord.split(":", 2)
            if len(parts) == 3:
                slug = parts[1]
                version_expr = parts[2]
                prop_key = find_version_prop_key(version_expr, props)
                resolved = resolve_expr(version_expr, props)
                if "${" in resolved:
                    deps.append(
                        {
                            "source": "unresolved",
                            "slug": slug,
                            "version_expr": version_expr,
                            "prop_key": prop_key,
                            "compare_version": props.get(prop_key, ""),
                            "display_version": resolved,
                            "_skip_reason": "unresolved Gradle expression",
                        }
                    )
                    continue
                loader_suffix = ""
                for suffix in MODRINTH_LOADER_SUFFIXES:
                    if resolved.endswith(suffix):
                        loader_suffix = suffix
                        break
                deps.append(
                    {
                        "source": "modrinth",
                        "slug": slug,
                        "version_expr": version_expr,
                        "prop_key": prop_key,
                        "compare_version": props.get(prop_key, "")
                        if prop_key
                        else resolved,
                        "display_version": resolved,
                        "loader_suffix": loader_suffix,
                    }
                )

        elif coord.startswith("curse.maven:"):
            # curse.maven:name-modid:fileid_expr
            rest = coord[len("curse.maven:") :]
            match = re.match(r"(.+)-(\d+):(.*)", rest)
            if match:
                name = match.group(1)
                mod_id = match.group(2)
                version_expr = match.group(3)
                prop_key = find_version_prop_key(version_expr, props)
                resolved = resolve_expr(version_expr, props)
                if "${" in resolved:
                    deps.append(
                        {
                            "source": "unresolved",
                            "slug": name,
                            "version_expr": version_expr,
                            "prop_key": prop_key,
                            "compare_version": props.get(prop_key, ""),
                            "display_version": resolved,
                            "_skip_reason": "unresolved Gradle expression",
                        }
                    )
                    continue
                raw_value = props.get(prop_key, "") if prop_key else resolved
                deps.append(
                    {
                        "source": "curseforge",
                        "slug": name,
                        "mod_id": mod_id,
                        "version_expr": version_expr,
                        "prop_key": prop_key,
                        "compare_version": raw_value,
                        "display_version": resolved,
                    }
                )

        else:
            # 标准 Maven: group:artifact:version[:classifier]
            parts = coord.split(":")
            if len(parts) >= 3:
                group = parts[0]
                artifact_expr = parts[1]
                version_expr = parts[2]
                artifact = resolve_expr(artifact_expr, props)
                resolved_ver = resolve_expr(version_expr, props)
                prop_key = find_version_prop_key(version_expr, props)
                if "${" in artifact or "${" in resolved_ver:
                    deps.append(
                        {
                            "source": "unresolved",
                            "group": group,
                            "artifact": artifact,
                            "version_expr": version_expr,
                            "prop_key": prop_key,
                            "compare_version": props.get(prop_key, ""),
                            "display_version": resolved_ver,
                            "_skip_reason": "unresolved Gradle expression",
                        }
                    )
                    continue
                deps.append(
                    {
                        "source": "maven",
                        "group": group,
                        "artifact": artifact,
                        "artifact_expr": artifact_expr,
                        "version_expr": version_expr,
                        "prop_key": prop_key,
                        "compare_version": props.get(prop_key, "")
                        if prop_key
                        else resolved_ver,
                        "display_version": resolved_ver,
                    }
                )

    return deps


# ─── API 查询 ───


def check_modrinth(slug, mc_version, include_prerelease=None):
    """查询 Modrinth 最新兼容版本；默认仅返回 release。"""
    if include_prerelease is None:
        include_prerelease = INCLUDE_PRERELEASE
    url = (
        f"https://api.modrinth.com/v2/project/{slug}/version"
        f"?loaders=%5B%22{LOADER}%22%5D"
        f"&game_versions=%5B%22{mc_version}%22%5D"
    )
    data = http_get_json(url)
    if not data:
        LAST_QUERY_REASON["_"] = (
            "fail",
            LAST_HTTP_ERROR.get(url, f"Modrinth 无 {mc_version}/{LOADER} 版本"),
        )
        return None

    def make_result(v):
        return {
            "version": v["version_number"],
            "id": v["id"],
            "type": v["version_type"],
            "date": v["date_published"][:10],
        }

    for v in data:
        if v.get("version_type") == "release":
            return make_result(v)

    if not include_prerelease:
        LAST_QUERY_REASON["_"] = (
            "skip",
            "Modrinth only has prerelease versions (pass --include-prerelease to include)",
        )
        return None

    for vtype in ("beta", "alpha"):
        for v in data:
            if v.get("version_type") == vtype:
                return make_result(v)
    return None


def check_curseforge(mod_id, mc_version):
    """查询 CurseForge 最新兼容文件（官方 API，需要 key）。"""
    try:
        key = get_api_key()
    except MissingApiKey as e:
        # 没 key 不是"查询失败"，是这个源本来就查不了，标成跳过免得混淆判断
        LAST_QUERY_REASON["_"] = ("skip", str(e))
        return None

    url = cf_files_url(mod_id, mc_version, LOADER)
    data = http_get_json(url, auth_headers(key))
    if not data:
        reason = LAST_HTTP_ERROR.get(url, "CurseForge 未返回文件列表")
        if reason.startswith("HTTP 401") or reason.startswith("HTTP 403"):
            reason += "（API key 无效或已失效）"
        LAST_QUERY_REASON["_"] = ("fail", reason)
        return None

    # 服务端已按 gameVersion + modLoaderType 筛过，这里不再本地过滤
    files = data.get("data", [])
    candidates = [file for file in files if file.get("releaseType") == 1]
    if not candidates and INCLUDE_PRERELEASE:
        candidates = [file for file in files if file.get("releaseType") in (2, 3)]
    if files and not candidates:
        LAST_QUERY_REASON["_"] = ("skip", "No CurseForge release (use --include-prerelease for beta/alpha)")
        return None
    newest = pick_newest(candidates)
    if not newest:
        LAST_QUERY_REASON["_"] = ("fail", f"CurseForge 无 {mc_version}/{LOADER} 文件")
        return None

    return {
        "file_id": str(newest["id"]),
        "filename": newest.get("displayName") or newest["fileName"],
        "type": RELEASE_TYPES.get(newest.get("releaseType", 0), "unknown"),
        "date": newest.get("fileDate", "")[:10],
    }


# ─── Maven 仓库映射 ───

MAVEN_METADATA_URLS = {
    "software.bernie.geckolib": "https://dl.cloudsmith.io/public/geckolib3/geckolib/maven/software/bernie/geckolib/{artifact}/maven-metadata.xml",
    "mezz.jei": "https://maven.blamejared.com/mezz/jei/{artifact}/maven-metadata.xml",
    "io.redspace": "https://code.redspace.io/releases/io/redspace/{artifact}/maven-metadata.xml",
    "com.hollingsworth.ars_nouveau": "https://maven.blamejared.com/com/hollingsworth/ars_nouveau/{artifact}/maven-metadata.xml",
    "vazkii.patchouli": "https://maven.blamejared.com/vazkii/patchouli/{artifact}/maven-metadata.xml",
    "io.wispforest": "https://maven.wispforest.io/releases/io/wispforest/{artifact}/maven-metadata.xml",
    "net.neoforged": "https://maven.neoforged.net/releases/net/neoforged/{artifact}/maven-metadata.xml",
    "net.minecraftforge": "https://maven.minecraftforge.net/net/minecraftforge/{artifact}/maven-metadata.xml",
    "org.spongepowered": "https://repo.spongepowered.org/repository/maven-public/org/spongepowered/{artifact}/maven-metadata.xml",
    "top.theillusivec4.curios": "https://maven.theillusivec4.top/top/theillusivec4/curios/{artifact}/maven-metadata.xml",
}


def check_maven(group, artifact, mc_version, version_prefix=None, current_version=""):
    """Select a release without falling back outside an explicit Minecraft branch."""
    template = MAVEN_METADATA_URLS.get(group)
    if not template:
        # 不是"查询失败"，是这个 group 压根没有已知的 metadata 源
        # （例如 mavenLocal 里的本地构件）。标成 skip，别混进失败计数里误导人。
        LAST_QUERY_REASON["_"] = ("skip", f"{group} 无已知 maven 源（本地/私有仓库？）")
        return None

    url = template.format(artifact=artifact)
    root = http_get_xml(url)
    if root is None:
        LAST_QUERY_REASON["_"] = ("fail", LAST_HTTP_ERROR.get(url, "未知错误"))
        return None

    info = extract_latest(root)
    versions = extract_versions(root)
    if info.get("release") and info["release"] not in versions:
        versions.append(info["release"])

    mc_boundary = re.compile(r"(?<![.\d])" + re.escape(mc_version) + r"(?![.\d])")
    loader_marker = re.compile(r"(?:^|[.+_-])(neoforge|forge|fabric|quilt)(?=$|[.+_,-])", re.I)
    if (group, artifact) == ("net.minecraftforge", "forge"):
        version_prefix = f"{mc_version}-"
    if version_prefix:
        versions = [v for v in versions if v.startswith(version_prefix)]
    elif mc_boundary.search(current_version):
        versions = [v for v in versions if mc_boundary.search(v)]
    versions = [
        v for v in versions
        if all(marker.lower() == LOADER for marker in loader_marker.findall(v))
    ]
    releases = [v for v in versions if not is_prerelease(v)]
    if releases:
        info["compatible_latest"] = releases[0]
    elif versions and INCLUDE_PRERELEASE:
        info["compatible_latest"] = versions[0]
    else:
        LAST_QUERY_REASON["_"] = ("skip", f"No Maven release matches MC {mc_version}/{LOADER}")
        return None
    return info


# ─── 版本比较 ───


def versions_match(current, latest_info, source):
    """判断当前版本和最新版本是否实质上相同。

    处理各种格式差异：
    - Modrinth: 属性值可能是 version_id（如 j16Kori6）或含格式后缀（如 3.1.3-neoforge,1.21.1）
    - CurseForge: 复合格式如 "7510722-sources-7510726"

    对于 Modrinth，latest_info 是完整的返回字典（含 version 和 id）。
    对于 CurseForge，latest_info 是 file_id 字符串。
    """
    if source == "modrinth":
        version_number = latest_info["version"]
        version_id = latest_info["id"]
        # 精确匹配版本号或版本 ID
        if current == version_number or current == version_id:
            return True
        # Ignore only recognized loader decorations, not arbitrary version suffixes.
        base, tail = split_decoration(current)
        return bool(tail) and (base == version_number or base + tail.split(",", 1)[0] == version_number)

    if source == "curseforge":
        file_id = latest_info
        if current == file_id:
            return True
        # 复合版本格式: "7510722-sources-7510726" 包含主文件 ID
        return bool(re.search(rf"(?<!\d){re.escape(file_id)}(?!\d)", current))

    return current == latest_info


# ─── 主逻辑 ───


def upstream_version(entry):
    """取该依赖在上游的新版本号（未经属性格式加工）。"""
    latest = entry["latest"] or {}
    if entry["source"] == "curseforge":
        return latest.get("file_id", "?")
    if entry["source"] == "maven":
        return latest.get("compatible_latest", latest.get("release", "?"))
    return latest.get("version", "?")


def split_decoration(prop_value):
    """把属性值拆成（版本主体, 装饰尾巴）。

    只识别现实中真出现过的一种装饰：Modrinth 的 loader 后缀，以及跟在它后面的
    ",<mc版本>" 尾巴。例如：
      "3.1.8-neoforge,1.21.1" -> ("3.1.8", "-neoforge,1.21.1")
      "1.21.1-1.10.0-neoforge" -> ("1.21.1-1.10.0", "-neoforge")
      "3.27"                   -> ("3.27", "")
    不做更激进的猜测：认不出来就原样返回，让人自己判断。
    """
    match = _LOADER_DECORATION_RE.search(prop_value)
    if match:
        return prop_value[:match.start()], match.group()
    return prop_value, ""


def suggest_prop_value(entry, current_prop_value, version_expr=""):
    """给出该写进 gradle.properties 的新属性值，保留原有的格式装饰并避免重复前缀/loader 后缀。"""
    if entry["source"] == "curseforge":
        return entry["latest"]["file_id"]
    new_ver = upstream_version(entry)
    prop_key = entry.get("prop_key")
    placeholder = "${" + prop_key + "}" if prop_key else ""
    # Avoid duplicating MC prefix when coordinate is "${minecraft_version}-${forge_version}"
    if version_expr.startswith("${minecraft_version}-"):
        prefix = MC_VERSION + "-"
        if not new_ver.startswith(prefix):
            return None
        new_ver = new_ver[len(prefix):]
        version_expr = version_expr[len("${minecraft_version}-"):]
    if placeholder and version_expr != placeholder:
        # A template may already append a loader suffix. Only emit a value when
        # substituting it back into the template yields the upstream version.
        if version_expr.startswith(placeholder):
            suffix = version_expr[len(placeholder):]
            if suffix and new_ver.endswith(suffix):
                return new_ver[:-len(suffix)]
        return None
    if entry["source"] != "modrinth":
        return new_ver
    _, tail = split_decoration(current_prop_value)
    if tail:
        # Prevent duplicate loader markers (e.g. "11.13.4+forge" + "-forge")
        loader_name = ""
        for suffix in MODRINTH_LOADER_SUFFIXES:
            if tail.startswith(suffix):
                loader_name = suffix[1:]
                break
        if loader_name and re.search(
            rf"(?:^|[+\-._]){re.escape(loader_name)}(?:$|[+\-._,])",
            new_ver,
            re.IGNORECASE,
        ):
            # Preserve any trailing ",<mc_version>" part if present in tail
            comma_idx = tail.find(",")
            return new_ver + (tail[comma_idx:] if comma_idx != -1 else "")
    return new_ver + tail


def display_name(dep):
    """获取依赖的显示名称。"""
    if dep["source"] in ("maven", "local"):
        return dep.get("artifact", "?")
    return dep.get("slug") or dep.get("artifact", "?")


def main():
    # check_modrinth / check_curseforge / check_maven 直接读这些全局量
    global MC_VERSION, LOADER, INCLUDE_PRERELEASE

    parser = argparse.ArgumentParser(description="批量检查所有依赖的最新版本")
    parser.add_argument("--project-dir", default=".", help="项目根目录 (默认当前目录)")
    parser.add_argument(
        "--mc",
        default=None,
        help="Minecraft 版本（默认从 gradle.properties 自动推断）",
    )
    parser.add_argument(
        "--loader",
        default=None,
        choices=sorted(LOADER_TYPES),
        help="加载器（默认从 build.gradle 自动推断）",
    )
    parser.add_argument(
        "--include-prerelease",
        action="store_true",
        help="Allow prereleases when no compatible release is available",
    )
    parser.add_argument("--json", action="store_true", help="输出 JSON 格式")
    args = parser.parse_args()

    props_path = os.path.join(args.project_dir, "gradle.properties")
    build_path = os.path.join(args.project_dir, "build.gradle")
    if not os.path.exists(build_path):
        kts_path = os.path.join(args.project_dir, "build.gradle.kts")
        if os.path.exists(kts_path):
            build_path = kts_path

    if not os.path.exists(props_path):
        print(f"错误: 未找到 {props_path}", file=sys.stderr)
        sys.exit(1)
    if not os.path.exists(build_path):
        print(f"错误: 未找到 build.gradle / build.gradle.kts ({args.project_dir})", file=sys.stderr)
        sys.exit(1)

    props = parse_properties(props_path)
    detected_mc, detected_loader = detect_project_target(props, build_path)
    mc_version = args.mc or detected_mc
    loader = args.loader or detected_loader
    if not mc_version or not loader:
        missing = []
        if not mc_version:
            missing.append("--mc")
        if not loader:
            missing.append("--loader")
        print(
            f"错误: 无法从项目文件唯一推断目标版本，请显式传入 {' '.join(missing)}",
            file=sys.stderr,
        )
        sys.exit(2)

    MC_VERSION, LOADER = mc_version, loader
    INCLUDE_PRERELEASE = bool(args.include_prerelease)

    deps = parse_dependencies(build_path, props)

    # 添加 NeoForge 自身的版本检查（不在 dependencies 块中，需特殊处理）
    neo_version = props.get("neo_version")
    if neo_version:
        # NeoForge 版本格式为 "21.1.xxx"，对应的 MC 版本前缀为 "21.1."
        # 从 mc_version 推导 NeoForge 的主版本前缀
        mc_parts = mc_version.split(".")
        if len(mc_parts) >= 2:
            neo_major = mc_parts[1]  # 1.21.1 -> "21"
            neo_minor = mc_parts[2] if len(mc_parts) > 2 else "0"  # -> "1"
            neo_prefix = f"{neo_major}.{neo_minor}."
        else:
            neo_prefix = ""
        deps.insert(
            0,
            {
                "source": "maven",
                "group": "net.neoforged",
                "artifact": "neoforge",
                "artifact_expr": "neoforge",
                "version_expr": "${neo_version}",
                "prop_key": "neo_version",
                "compare_version": neo_version,
                "display_version": neo_version,
                "_neo_prefix": neo_prefix,  # 用于版本过滤
            },
        )

    results = []
    total = len(deps)

    for i, dep in enumerate(deps, 1):
        source = dep["source"]
        compare_ver = dep["compare_version"]
        display_ver = dep["display_version"]
        prop_key = dep.get("prop_key")
        name = display_name(dep)

        if not args.json:
            print(f"[{i}/{total}] {name} ({source})...", end=" ", flush=True)

        entry = {
            "source": source,
            "name": name,
            "current_version": display_ver,
            "prop_key": prop_key,
            "latest": None,
            "update_available": False,
            "status": "ok",
            "reason": None,
        }
        LAST_QUERY_REASON.clear()

        if source in ("local", "unresolved"):
            LAST_QUERY_REASON["_"] = ("skip", dep.get("_skip_reason", source))

        elif source == "modrinth":
            entry["slug"] = dep["slug"]
            entry["loader_suffix"] = dep.get("loader_suffix", "")
            latest = check_modrinth(dep["slug"], mc_version)
            if latest:
                entry["latest"] = latest
                # 传入完整 latest dict 以便同时比较 version 和 id。
                # 属性值和拼接后的完整值都要比：像 irons-lib 这种
                # "${minecraft_version}-${irons_lib_version}" 的写法，属性里只有
                # "2.1.0"，而上游版本号是 "1.21.1-2.1.0"，只比属性值会误报可更新。
                entry["update_available"] = not (
                    versions_match(compare_ver, latest, "modrinth")
                    or versions_match(display_ver, latest, "modrinth")
                )

        elif source == "curseforge":
            entry["slug"] = dep["slug"]
            entry["mod_id"] = dep["mod_id"]
            latest = check_curseforge(dep["mod_id"], mc_version)
            if latest:
                entry["latest"] = latest
                # CurseForge 用 file_id 比较，处理复合格式
                entry["update_available"] = not versions_match(
                    compare_ver, latest["file_id"], "curseforge"
                )

        elif source == "maven":
            entry["group"] = dep["group"]
            entry["artifact"] = dep["artifact"]
            neo_prefix = dep.get("_neo_prefix")
            latest = check_maven(
                dep["group"],
                dep["artifact"],
                mc_version,
                version_prefix=neo_prefix,
                current_version=display_ver,
            )
            if latest:
                entry["latest"] = latest
                entry["update_available"] = latest["compatible_latest"] != display_ver

        if entry["latest"] is None:
            status, reason = LAST_QUERY_REASON.get("_", ("fail", "未知错误"))
            entry["status"] = status
            entry["reason"] = reason

        # 算出该写回 gradle.properties 的那一行，省得人工拼格式
        if entry["update_available"] and prop_key:
            entry["new_prop_value"] = suggest_prop_value(entry, compare_ver, dep["version_expr"])

        if not args.json:
            if entry["update_available"]:
                newval = entry.get("new_prop_value")
                if source == "curseforge":
                    head = f"{compare_ver} -> {entry['latest']['file_id']} ({entry['latest']['filename']})"
                else:
                    head = f"{compare_ver} -> {upstream_version(entry)}"
                print(head)
                # 属性值带格式装饰（如 "-neoforge,1.21.1"）时，上面那行只给了版本主体，
                # 照抄会丢掉尾巴。这种情况显式给出该写回的整行。
                if newval and newval != upstream_version(entry):
                    print(f"{'':>4}↳ 写回: {prop_key}={newval}")
            elif entry["latest"]:
                print("OK")
            elif entry["status"] == "skip":
                print(f"跳过（{entry['reason']}）")
            else:
                print(f"查询失败（{entry['reason']}）")

        results.append(entry)
        if source not in ("local", "unresolved"):
            time.sleep(REQUEST_DELAY)

    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        # 摘要
        updates = [r for r in results if r["update_available"]]
        failures = [r for r in results if r["latest"] is None and r["status"] != "skip"]
        skipped = [r for r in results if r["status"] == "skip"]
        queried = sum(1 for r in results if r["source"] not in ("local", "unresolved"))
        up_to_date = queried - len(updates) - len(failures) - sum(
            1 for r in skipped if r["source"] not in ("local", "unresolved")
        )
        print(f"\n--- 摘要 (MC {mc_version} / {loader}) ---")
        print(f"检测到: {total} 个依赖 | 实际查询: {queried} 个")
        print(f"已最新: {up_to_date} 个")
        print(f"可更新: {len(updates)} 个")
        if updates:
            for u in updates:
                name = u.get("slug") or u.get("artifact", "?")
                if u["source"] == "curseforge":
                    print(
                        f"  - {name}: {u['current_version']} -> {u['latest']['file_id']}"
                    )
                elif u["source"] == "maven":
                    new_ver = u["latest"].get(
                        "compatible_latest", u["latest"].get("release", "?")
                    )
                    print(f"  - {name}: {u['current_version']} -> {new_ver}")
                else:
                    print(
                        f"  - {name}: {u['current_version']} -> {u['latest']['version']}"
                    )
                # 直接给出该写进 gradle.properties 的整行，含 loader 后缀等格式装饰
                if u.get("new_prop_value") and u.get("prop_key"):
                    print(f"      {u['prop_key']}={u['new_prop_value']}")
        if failures:
            print(f"查询失败: {len(failures)} 个")
            for f in failures:
                print(f"  - {f.get('name', '?')}: {f.get('reason', '?')}")
        if skipped:
            print(f"跳过（无法查询）: {len(skipped)} 个")
            for s in skipped:
                print(f"  - {s.get('name', '?')}: {s.get('reason', '?')}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    main()
