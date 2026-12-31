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

# 默认值，可被 --mc / --loader 覆盖（main() 里回写这两个全局量）
MC_VERSION = "1.21.1"
LOADER = "neoforge"
REQUEST_DELAY = 0.3  # 请求间隔，避免触发限流

# Modrinth maven 支持的 loader 后缀。若版本表达式以这些后缀结尾（如 "${ver}-neoforge"），
# 输出时也给新版本附上同样的后缀，避免让人误以为该后缀可以删去。
# 详见 SKILL.md "Modrinth 的 -<loader> 后缀" 段。
MODRINTH_LOADER_SUFFIXES = ("-neoforge", "-forge", "-fabric", "-quilt")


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
    return keys[0] if keys else None


def parse_dependencies(build_gradle_path, props):
    """从 build.gradle 提取依赖声明，返回结构化列表。
    props 用于解析 artifact 名中的变量（如 ${minecraft_version}）。"""
    deps = []
    with open(build_gradle_path, encoding="utf-8") as f:
        content = f.read()

    # 匹配所有 implementation/compileOnly/runtimeOnly 声明
    dep_pattern = re.compile(
        r'(?:implementation|compileOnly|runtimeOnly)\s*\(\s*"([^"]+)"\s*\)'
    )

    for m in dep_pattern.finditer(content):
        coord = m.group(1)

        if coord.startswith("maven.modrinth:"):
            # maven.modrinth:slug:version_expr
            parts = coord.split(":", 2)
            if len(parts) == 3:
                slug = parts[1]
                version_expr = parts[2]
                prop_key = find_version_prop_key(version_expr, props)
                resolved = resolve_expr(version_expr, props)
                # 检测 Modrinth loader 后缀（如 "-neoforge"），用于输出回显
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
                        # 实际用于比较的版本值（仅属性值，非拼接后的完整字符串）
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
                raw_value = (
                    props.get(prop_key, "")
                    if prop_key
                    else resolve_expr(version_expr, props)
                )
                deps.append(
                    {
                        "source": "curseforge",
                        "slug": name,
                        "mod_id": mod_id,
                        "version_expr": version_expr,
                        "prop_key": prop_key,
                        "compare_version": raw_value,
                        "display_version": resolve_expr(version_expr, props),
                    }
                )

        else:
            # 标准 Maven: group:artifact:version
            parts = coord.split(":", 2)
            if len(parts) == 3:
                group = parts[0]
                artifact_expr = parts[1]
                version_expr = parts[2]
                # 解析 artifact 中的变量
                artifact = resolve_expr(artifact_expr, props)
                prop_key = find_version_prop_key(version_expr, props)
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
                        else resolve_expr(version_expr, props),
                        "display_version": resolve_expr(version_expr, props),
                    }
                )

    return deps


# ─── API 查询 ───


def check_modrinth(slug, mc_version):
    """查询 Modrinth 最新兼容版本。"""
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

    # 优先 release，其次 beta
    for vtype in ("release", "beta", "alpha"):
        for v in data:
            if v.get("version_type") == vtype:
                return make_result(v)
    if data:
        return make_result(data[0])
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
    newest = pick_newest(data.get("data", []))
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
    "top.theillusivec4.curios": "https://maven.theillusivec4.top/top/theillusivec4/curios/{artifact}/maven-metadata.xml",
}


def check_maven(group, artifact, mc_version, version_prefix=None):
    """查询 Maven 仓库最新版本。

    version_prefix: 可选的版本前缀过滤（如 "21.1." 用于 NeoForge），
                    当依赖的版本号不包含 MC 版本字符串时使用。
    """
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

    versioning = root.find("versioning")
    if versioning is None:
        return None

    info = {}
    release_elem = versioning.find("release")
    latest_elem = versioning.find("latest")
    if release_elem is not None and release_elem.text:
        info["release"] = release_elem.text
    if latest_elem is not None and latest_elem.text:
        info["latest"] = latest_elem.text

    # 从版本列表中找兼容的
    versions_elem = versioning.find("versions")
    if versions_elem is not None:
        all_versions = [v.text for v in versions_elem.findall("version") if v.text]
        all_versions.reverse()

        if version_prefix:
            # 使用前缀过滤（如 NeoForge "21.1."），排除 alpha/snapshot
            compatible = [
                v
                for v in all_versions
                if v.startswith(version_prefix)
                and "SNAPSHOT" not in v.upper()
                and "alpha" not in v.lower()
            ]
        else:
            # 过滤含 mc_version 的，排除 SNAPSHOT、FABRIC、FORGE（非 NEOFORGE）
            # 使用边界匹配避免 1.21.1 匹配到 1.21.10/1.21.11
            mc_boundary = re.compile(re.escape(mc_version) + r"(?![.\d])")
            compatible = [
                v
                for v in all_versions
                if mc_boundary.search(v)
                and "SNAPSHOT" not in v.upper()
                and "FABRIC" not in v.upper()
                and not re.search(r"(?<!NEO)FORGE", v.upper())
            ]
        if compatible:
            info["compatible_latest"] = compatible[0]

    if info:
        return info
    return None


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
        # 属性值可能含格式后缀（如 "3.1.3-neoforge,1.21.1"），
        # 检查版本号是否为属性值的前缀部分
        if current.startswith(version_number):
            # 确保不是部分匹配（如 3.1 匹配 3.1.3）
            rest = current[len(version_number) :]
            if not rest or not rest[0].isdigit():
                return True
        return False

    if source == "curseforge":
        file_id = latest_info
        if current == file_id:
            return True
        # 复合版本格式: "7510722-sources-7510726" 包含主文件 ID
        if file_id in current:
            return True
        return False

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
    for suffix in MODRINTH_LOADER_SUFFIXES:
        idx = prop_value.find(suffix)
        if idx != -1:
            return prop_value[:idx], prop_value[idx:]
    return prop_value, ""


def suggest_prop_value(entry, current_prop_value):
    """给出该写进 gradle.properties 的新属性值，保留原有的格式装饰。

    CurseForge 属性存的是 file id，直接换。其余情况把版本主体换成新版本，
    装饰尾巴（如 "-neoforge,1.21.1"）原样保留 —— 这一步以前得靠人肉拼，
    漏了尾巴就会解析到错的 loader。
    """
    if entry["source"] == "curseforge":
        return entry["latest"]["file_id"]
    _, tail = split_decoration(current_prop_value)
    return upstream_version(entry) + tail


def display_name(dep):
    """获取依赖的显示名称。"""
    if dep["source"] == "maven":
        return dep.get("artifact", "?")
    return dep.get("slug", "?")


def main():
    # check_modrinth / check_curseforge 直接读这两个全局量，下面按命令行参数回写
    global MC_VERSION, LOADER

    parser = argparse.ArgumentParser(description="批量检查所有依赖的最新版本")
    parser.add_argument("--project-dir", default=".", help="项目根目录 (默认当前目录)")
    parser.add_argument(
        "--mc", default=MC_VERSION, help=f"Minecraft 版本 (默认 {MC_VERSION})"
    )
    parser.add_argument(
        "--loader",
        default=LOADER,
        choices=sorted(LOADER_TYPES),
        help=f"加载器 (默认 {LOADER})",
    )
    parser.add_argument("--json", action="store_true", help="输出 JSON 格式")
    args = parser.parse_args()

    mc_version = args.mc
    MC_VERSION, LOADER = args.mc, args.loader

    props_path = os.path.join(args.project_dir, "gradle.properties")
    build_path = os.path.join(args.project_dir, "build.gradle")

    if not os.path.exists(props_path):
        print(f"错误: 未找到 {props_path}", file=sys.stderr)
        sys.exit(1)
    if not os.path.exists(build_path):
        print(f"错误: 未找到 {build_path}", file=sys.stderr)
        sys.exit(1)

    props = parse_properties(props_path)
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

        if source == "modrinth":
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
            )
            if latest:
                entry["latest"] = latest
                compat = latest.get("compatible_latest")
                if compat:
                    entry["update_available"] = compat != display_ver
                else:
                    # 没有带 MC 版本的兼容版本，用 release 比较
                    rel = latest.get("release", "")
                    if rel:
                        entry["update_available"] = rel != compare_ver

        if entry["latest"] is None:
            status, reason = LAST_QUERY_REASON.get("_", ("fail", "未知错误"))
            entry["status"] = status
            entry["reason"] = reason

        # 算出该写回 gradle.properties 的那一行，省得人工拼格式
        if entry["update_available"] and prop_key:
            entry["new_prop_value"] = suggest_prop_value(entry, compare_ver)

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
        time.sleep(REQUEST_DELAY)

    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        # 摘要
        updates = [r for r in results if r["update_available"]]
        # skip（本地/私有仓库，查不了）不算失败，否则每次都挂着一个假告警
        failures = [r for r in results if r["latest"] is None and r["status"] != "skip"]
        skipped = [r for r in results if r["status"] == "skip"]
        up_to_date = total - len(updates) - len(failures) - len(skipped)
        print(f"\n--- 摘要 ---")
        print(f"总计: {total} 个依赖")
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
    main()
