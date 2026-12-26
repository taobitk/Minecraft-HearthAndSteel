#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_remove_loot.py
------------------
CLI tool tự động sinh file KubeJS (LootJS) Server Scripts để XÓA LOOT TRIỆT ĐỂ.
Xóa khỏi MỌI nguồn: quái vật/boss đánh rơi, hòm rương dungeon/làng, câu cá, v.v.

Hỗ trợ:
  - Xóa theo từng Item ID cụ thể
  - Xóa theo toàn bộ Mod ID (dùng @modid)

Cách dùng:
  1. Xóa danh sách Item cụ thể:
     python gen_remove_loot.py -i "minecraft:diamond_sword,minecraft:diamond_helmet" -o loot_remove_diamond.js

  2. Xóa toàn bộ Loot của một mod:
     python gen_remove_loot.py -m "wom,epicfight" -o loot_remove_wom.js

  3. Kết hợp cả mod lẫn item:
     python gen_remove_loot.py -m wom -i "minecraft:totem_of_undying" -o loot_remove_custom.js
"""

import os
import sys
import json
import argparse
from datetime import datetime

# Thiết lập encoding UTF-8 cho Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
SERVER_DIR = os.path.join(KUBEJS_DIR, 'server_scripts')
DEFAULT_OUT_DIR = os.path.join(SERVER_DIR, 'minecraft', 'loot_tables')


def parse_list(raw_input) -> list:
    """Chuyển chuỗi phân tách bởi dấu phẩy hoặc list thành list các string sạch."""
    if not raw_input:
        return []
    if isinstance(raw_input, list):
        items = []
        for x in raw_input:
            items.extend([p.strip() for p in str(x).split(',') if p.strip()])
        return items
    return [p.strip() for p in str(raw_input).split(',') if p.strip()]


def generate_js(mods: list, items: list, note: str = "") -> str:
    """Sinh mã JavaScript LootJS chuẩn LootJS.modifiers."""
    lines = [
        "// Tự động tạo bởi Loot Remover Generator (gen_remove_loot.py)",
        f"// Thời gian tạo: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
    ]
    if note:
        lines.append(f"// Ghi chú: {note}")
    lines.append("")
    lines.append("LootJS.modifiers(event => {")
    lines.append("    console.log('[LootRemover] Đang áp dụng bộ lọc xóa loot toàn cục (/.*/)...');")
    lines.append("")
    lines.append("    // Áp dụng modifier cho TẤT CẢ loot table (quái rơi, rương nhặt, câu cá, khảo cổ...)")
    lines.append("    let globalModifier = event.addLootTableModifier(/.*/);")
    lines.append("")

    if mods:
        lines.append("    // ==================================================")
        lines.append("    // 1. XÓA TOÀN BỘ LOOT CỦA CÁC MOD")
        lines.append("    // ==================================================")
        for mod_id in mods:
            clean_mod = mod_id.lstrip('@')
            lines.append(f"    // Xóa toàn bộ item thuộc mod: {clean_mod}")
            lines.append(f"    globalModifier.removeLoot('@{clean_mod}');")
        lines.append("")

    if items:
        lines.append("    // ==================================================")
        lines.append("    // 2. XÓA TỪNG ITEM CỤ THỂ KHỎI LOOT")
        lines.append("    // ==================================================")
        lines.append("    globalModifier.removeLoot([")
        for item in items:
            lines.append(f"        '{item}',")
        lines.append("    ]);")
        lines.append("")

    lines.append("    console.log('[LootRemover] Đã áp dụng xóa loot hoàn tất!');")
    lines.append("});")
    lines.append("")
    return "\n".join(lines)


def resolve_output_path(out_arg: str) -> str:
    """Xác định đường dẫn lưu file JS đầy đủ."""
    if not out_arg:
        out_arg = "loot_remove_generated.js"
    if os.path.isabs(out_arg):
        return out_arg
    if os.path.dirname(out_arg) == '':
        return os.path.join(DEFAULT_OUT_DIR, out_arg)
    return os.path.abspath(os.path.join(KUBEJS_DIR, out_arg))


def main():
    parser = argparse.ArgumentParser(
        description="KubeJS / LootJS Loot Remover Generator",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument('-m', '--mods', nargs='*', help="Danh sách Mod ID cần xóa loot (phân tách bởi dấu phẩy hoặc khoảng trắng)")
    parser.add_argument('-i', '--items', nargs='*', help="Danh sách Item ID cần xóa loot (phân tách bởi dấu phẩy hoặc khoảng trắng)")
    parser.add_argument('-o', '--out', '--output', help="Đường dẫn file đầu ra (.js)")
    parser.add_argument('--note', default="", help="Ghi chú đính kèm ở đầu file JS")
    parser.add_argument('-c', '--config', help="File JSON cấu hình xóa (nếu có)")

    args = parser.parse_args()

    mods = []
    items = []
    out_path = args.out
    note = args.note

    if args.config:
        cfg_file = os.path.abspath(args.config)
        if not os.path.exists(cfg_file):
            print(f"[!] Không tìm thấy file config: {cfg_file}")
            sys.exit(1)
        with open(cfg_file, 'r', encoding='utf-8') as f:
            cfg = json.load(f)
        mods = parse_list(cfg.get('mods', []))
        items = parse_list(cfg.get('items', []))
        out_path = out_path or cfg.get('output_path')
        note = note or cfg.get('note', '')
    else:
        mods = parse_list(args.mods)
        items = parse_list(args.items)

    if not mods and not items:
        print("[!] Lỗi: Bạn cần cung cấp ít nhất một trong các tham số --mods hoặc --items!")
        print("    Ví dụ: python gen_remove_loot.py -i 'minecraft:diamond_sword' -o loot_remove_diamond.js")
        sys.exit(1)

    target_file = resolve_output_path(out_path)
    os.makedirs(os.path.dirname(target_file), exist_ok=True)

    js_content = generate_js(mods, items, note)
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print("=" * 65)
    print("[OK] ĐÃ SINH FILE XÓA LOOT THÀNH CÔNG!")
    print(f"📁 File đích : {target_file}")
    if mods:
        print(f"📦 Mod IDs   : {', '.join(mods)}")
    if items:
        print(f"🗡️ Items     : {len(items)} items")
    print("=" * 65)


if __name__ == '__main__':
    main()
