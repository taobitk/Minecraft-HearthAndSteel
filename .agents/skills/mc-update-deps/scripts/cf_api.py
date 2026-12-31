#!/usr/bin/env python3
"""CurseForge 官方 API 的共享封装。

为什么不用 www.curseforge.com/api/v1：那个非官方端点现在挂了 Cloudflare 挑战，
脚本和 curl 一律拿到 "Just a moment..." 的 HTML，表现为 HTTP 403。
官方 api.curseforge.com 需要 API key，但稳定可用。

key 的查找顺序：
  1. 环境变量 CURSEFORGE_API_KEY
  2. ~/.pakku/credentials 里的 curseforge_api_key 字段（pakku 用的就是这个文件）
"""

import json
import os

API_BASE = "https://api.curseforge.com/v1"

# CurseForge 的 modLoaderType 取值
LOADER_TYPES = {
    "any": 0,
    "forge": 1,
    "cauldron": 2,
    "liteloader": 3,
    "fabric": 4,
    "quilt": 5,
    "neoforge": 6,
}

RELEASE_TYPES = {1: "release", 2: "beta", 3: "alpha"}

PAKKU_CREDENTIALS = os.path.expanduser("~/.pakku/credentials")


class MissingApiKey(RuntimeError):
    """没找到 API key。调用方应把对应依赖标成"跳过"而不是"失败"。"""


def get_api_key():
    """按顺序查找 CurseForge API key，找不到就抛 MissingApiKey。"""
    key = os.environ.get("CURSEFORGE_API_KEY")
    if key:
        return key.strip()

    try:
        with open(PAKKU_CREDENTIALS, encoding="utf-8") as f:
            key = json.load(f).get("curseforge_api_key")
    except (OSError, json.JSONDecodeError, AttributeError):
        key = None

    if key:
        return str(key).strip()

    raise MissingApiKey(
        "未找到 CurseForge API key："
        f"环境变量 CURSEFORGE_API_KEY 未设置，{PAKKU_CREDENTIALS} 也读不到 "
        "curseforge_api_key 字段"
    )


def files_url(mod_id, mc_version, loader="neoforge", page_size=50):
    """拼出按 MC 版本和加载器筛选的文件列表 URL。

    交给服务端筛选，比拉全量再本地过滤可靠：CurseForge 的 gameVersions
    字段里加载器和 MC 版本混在一起，本地匹配容易把 Fabric 的文件算进来。
    """
    loader_type = LOADER_TYPES.get(loader.lower())
    if loader_type is None:
        raise ValueError(f"未知加载器 {loader!r}，可选：{', '.join(LOADER_TYPES)}")
    return (
        f"{API_BASE}/mods/{mod_id}/files"
        f"?gameVersion={mc_version}&modLoaderType={loader_type}&pageSize={page_size}"
    )


def auth_headers(key):
    return {"x-api-key": key, "Accept": "application/json"}


def pick_newest(files):
    """挑最新的一个：优先 release，其次 beta、alpha；同档内按文件日期取新。

    不能只按日期取全局最新——作者常在 release 之后继续发 beta，
    直接取最新会把测试版塞进构建里。
    """
    if not files:
        return None
    for rtype in (1, 2, 3):
        same = [f for f in files if f.get("releaseType") == rtype]
        if same:
            return max(same, key=lambda f: f.get("fileDate", ""))
    return max(files, key=lambda f: f.get("fileDate", ""))
