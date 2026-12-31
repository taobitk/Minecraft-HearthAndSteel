#!/usr/bin/env python3
"""查询 CurseForge 项目的最新兼容文件（走官方 api.curseforge.com，需要 API key）。

用法:
  python3 check_curseforge.py <mod_id> [--mc VERSION] [--loader NAME] [--top N]

示例:
  python3 check_curseforge.py 355044
  python3 check_curseforge.py 355044 --mc 1.20.1 --loader forge --top 5

key 从环境变量 CURSEFORGE_API_KEY 或 ~/.pakku/credentials 读取，见 cf_api.py。
"""

import argparse
import json
import sys
import urllib.error
import urllib.request

from cf_api import (
    LOADER_TYPES,
    RELEASE_TYPES,
    MissingApiKey,
    auth_headers,
    files_url,
    get_api_key,
)


def fetch_files(mod_id, mc_version, loader, key, page_size=50):
    """获取项目在指定 MC 版本 + 加载器下的文件列表。"""
    url = files_url(mod_id, mc_version, loader, page_size)
    req = urllib.request.Request(url, headers=auth_headers(key))
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = json.loads(resp.read())
    except urllib.error.HTTPError as e:
        hint = "（key 无效或已失效）" if e.code in (401, 403) else ""
        print(f"错误: HTTP {e.code} - mod {mod_id}{hint}", file=sys.stderr)
        return []
    except urllib.error.URLError as e:
        print(f"错误: 网络请求失败 - {e.reason}", file=sys.stderr)
        return []

    return data.get("data", [])


def format_file(f):
    """格式化单个文件信息。"""
    return {
        "file_id": f["id"],
        "filename": f["fileName"],
        "display_name": f.get("displayName", ""),
        "type": RELEASE_TYPES.get(f.get("releaseType", 0), "unknown"),
        "date": f.get("fileDate", "")[:10],
        "downloads": f.get("downloadCount", 0),
        "game_versions": f.get("gameVersions", []),
    }


def main():
    parser = argparse.ArgumentParser(description="查询 CurseForge 最新兼容文件")
    parser.add_argument("mod_id", help="CurseForge mod ID")
    parser.add_argument("--mc", default="1.20.1", help="Minecraft 版本 (默认 1.20.1)")
    parser.add_argument(
        "--loader",
        default="forge",
        choices=sorted(LOADER_TYPES),
        help="加载器 (默认 forge)",
    )
    parser.add_argument("--top", type=int, default=1, help="显示前 N 个文件 (默认 1)")
    parser.add_argument("--type", default="release", choices=("release", "beta", "alpha", "any"))
    parser.add_argument("--json", action="store_true", help="输出 JSON 格式")
    args = parser.parse_args()

    try:
        key = get_api_key()
    except MissingApiKey as e:
        print(f"错误: {e}", file=sys.stderr)
        sys.exit(2)

    files = fetch_files(args.mod_id, args.mc, args.loader, key)
    if args.type != "any":
        files = [f for f in files if RELEASE_TYPES.get(f.get("releaseType")) == args.type]
    if not files:
        print(f"未找到 mod {args.mod_id} 的兼容文件 (MC {args.mc}, {args.loader}, {args.type})")
        sys.exit(1)

    files.sort(key=lambda f: f.get("fileDate", ""), reverse=True)
    results = [format_file(f) for f in files[: args.top]]

    if args.json:
        print(json.dumps(results, indent=2, ensure_ascii=False))
    else:
        for r in results:
            label = r["display_name"] or r["filename"]
            print(f"{r['file_id']}  {label}  ({r['type']})  {r['date']}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    main()
