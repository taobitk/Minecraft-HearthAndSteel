#!/usr/bin/env python3
"""查询 Maven 仓库中的最新版本。

支持解析 maven-metadata.xml 获取最新版本号。

用法:
  python3 check_maven.py <metadata_url> [--filter REGEX]

示例:
  python3 check_maven.py "https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml" --filter "21\\.1\\."
  python3 check_maven.py "https://maven.blamejared.com/mezz/jei/jei-1.21.1-neoforge/maven-metadata.xml"
  python3 check_maven.py "https://code.redspace.io/releases/io/redspace/irons_spellbooks/maven-metadata.xml"
"""

import argparse
import json
import re
import sys
import urllib.request
import urllib.error
import xml.etree.ElementTree as ET


def is_prerelease(version):
    return bool(re.search(
        r"(?:^|[._+-])(?:snapshot|alpha|beta|rc|cr|milestone|m|preview|pre)"
        r"(?:\d+)?(?=$|[._+-])",
        version,
        re.IGNORECASE,
    ))


def fetch_metadata(url):
    """获取并解析 maven-metadata.xml。"""
    req = urllib.request.Request(url, headers={"User-Agent": "winefoxs-spellbooks/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return ET.fromstring(resp.read())
    except urllib.error.HTTPError as e:
        print(f"错误: HTTP {e.code} - {url}", file=sys.stderr)
        return None
    except urllib.error.URLError as e:
        print(f"错误: 网络请求失败 - {e.reason}", file=sys.stderr)
        return None
    except ET.ParseError as e:
        print(f"错误: XML 解析失败 - {e}", file=sys.stderr)
        return None


def extract_versions(root):
    """从 metadata XML 提取版本列表。"""
    versions = []
    versioning = root.find("versioning")
    if versioning is None:
        return versions

    versions_elem = versioning.find("versions")
    if versions_elem is not None:
        for v in versions_elem.findall("version"):
            if v.text:
                versions.append(v.text)

    # 最新发布的在后面，反转使最新的在前
    versions.reverse()
    return versions


def extract_latest(root):
    """从 metadata XML 提取 latest 和 release 标签。"""
    info = {}
    versioning = root.find("versioning")
    if versioning is not None:
        latest = versioning.find("latest")
        release = versioning.find("release")
        if latest is not None and latest.text:
            info["latest"] = latest.text
        if release is not None and release.text:
            info["release"] = release.text
    return info


def main():
    parser = argparse.ArgumentParser(description="查询 Maven 仓库最新版本")
    parser.add_argument("url", help="maven-metadata.xml 的完整 URL")
    parser.add_argument(
        "--filter", default=None, help="正则表达式过滤版本号 (例如 '21\\.1\\.')"
    )
    parser.add_argument(
        "--mc-filter",
        default=None,
        help="按 MC 版本过滤 (例如 '1.21.1')，自动排除 SNAPSHOT/FABRIC/FORGE",
    )
    parser.add_argument("--top", type=int, default=1, help="显示前 N 个版本 (默认 1)")
    parser.add_argument("--json", action="store_true", help="输出 JSON 格式")
    parser.add_argument("--no-snapshot", action="store_true", help="排除 SNAPSHOT 版本")
    parser.add_argument("--include-prerelease", action="store_true", help="Include prerelease versions")
    args = parser.parse_args()

    root = fetch_metadata(args.url)
    if root is None:
        sys.exit(1)

    meta = extract_latest(root)
    versions = extract_versions(root)

    if not args.include_prerelease:
        versions = [v for v in versions if not is_prerelease(v)]

    if args.no_snapshot:
        versions = [v for v in versions if "SNAPSHOT" not in v.upper()]

    if args.mc_filter:
        # 边界匹配：避免 1.21.1 匹配到 1.21.10/1.21.11
        mc_boundary = re.compile(re.escape(args.mc_filter) + r"(?![.\d])")
        versions = [
            v
            for v in versions
            if mc_boundary.search(v)
            and "SNAPSHOT" not in v.upper()
            and "FABRIC" not in v.upper()
            and not re.search(r"(?<!NEO)FORGE", v.upper())
        ]

    if args.filter:
        pattern = re.compile(args.filter)
        versions = [v for v in versions if pattern.search(v)]

    if not versions:
        print("未找到匹配的版本")
        sys.exit(1)

    results = versions[: args.top]

    if args.json:
        output = {"meta": meta, "versions": results}
        print(json.dumps(output, indent=2, ensure_ascii=False))
    else:
        if meta:
            parts = []
            if "release" in meta:
                parts.append(f"release={meta['release']}")
            if "latest" in meta:
                parts.append(f"latest={meta['latest']}")
            print(f"[{', '.join(parts)}]")
        for v in results:
            print(v)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    main()
