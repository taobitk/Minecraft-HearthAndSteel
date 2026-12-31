#!/usr/bin/env python3
"""查询 Modrinth 项目的最新兼容版本。

用法:
  python3 check_modrinth.py <slug> [--mc VERSION] [--loader LOADER] [--type release|beta|alpha] [--top N]

示例:
  python3 check_modrinth.py geckolib
  python3 check_modrinth.py jade --top 5
  python3 check_modrinth.py curios --type release
"""

import argparse
import json
import sys
import urllib.request
import urllib.error

API_BASE = "https://api.modrinth.com/v2"


def fetch_versions(slug, mc_version="1.20.1", loader="forge"):
    """获取项目的所有兼容版本。"""
    url = (
        f"{API_BASE}/project/{slug}/version"
        f"?loaders=%5B%22{loader}%22%5D"
        f"&game_versions=%5B%22{mc_version}%22%5D"
    )
    req = urllib.request.Request(url, headers={"User-Agent": "winefoxs-spellbooks/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        print(f"错误: HTTP {e.code} - {slug}", file=sys.stderr)
        return []
    except urllib.error.URLError as e:
        print(f"错误: 网络请求失败 - {e.reason}", file=sys.stderr)
        return []


def filter_by_type(versions, version_type):
    """按版本类型过滤。"""
    if version_type == "any":
        return versions
    return [v for v in versions if v.get("version_type") == version_type]


def format_version(v):
    """格式化单个版本信息。"""
    return {
        "version": v["version_number"],
        "type": v["version_type"],
        "date": v["date_published"][:10],
        "downloads": v.get("downloads", 0),
        "id": v["id"],
    }


def main():
    parser = argparse.ArgumentParser(description="查询 Modrinth 最新兼容版本")
    parser.add_argument("slug", help="Modrinth 项目 slug")
    parser.add_argument("--mc", default="1.20.1", help="Minecraft 版本 (默认 1.20.1)")
    parser.add_argument("--loader", default="forge", help="加载器 (默认 forge)")
    parser.add_argument(
        "--type",
        dest="vtype",
        default="release",
        choices=["release", "beta", "alpha", "any"],
        help="版本类型过滤 (默认 release)",
    )
    parser.add_argument("--top", type=int, default=1, help="显示前 N 个版本 (默认 1)")
    parser.add_argument("--json", action="store_true", help="输出 JSON 格式")
    args = parser.parse_args()

    versions = fetch_versions(args.slug, args.mc, args.loader)
    if not versions:
        print(f"未找到 {args.slug} 的兼容版本 (MC {args.mc}, {args.loader})")
        sys.exit(1)

    versions = filter_by_type(versions, args.vtype)
    if not versions:
        print(f"未找到 {args.slug} 的 {args.vtype} 版本")
        sys.exit(1)

    results = [format_version(v) for v in versions[: args.top]]

    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        for r in results:
            print(
                f"{r['version']}  ({r['type']})  {r['date']}  downloads={r['downloads']}"
            )


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    main()
