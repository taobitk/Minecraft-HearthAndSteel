#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_remove_recipes.py
---------------------
CLI tool tự động sinh file KubeJS Server Scripts để XÓA CÔNG THỨC CHẾ TẠO.
Hỗ trợ xóa theo:
  - Toàn bộ Mod ID (ví dụ: wom, epicfight, ironchest)
  - Từng Item Output cụ thể (ví dụ: minecraft:diamond_sword)
  - Recipe Type (ví dụ: minecraft:smithing_trim, minecraft:smelting)

Cách dùng:
  1. Xóa toàn bộ công thức của một mod:
     python gen_remove_recipes.py -m wom -o remove_wom_recipes.js

  2. Xóa danh sách item cụ thể:
     python gen_remove_recipes.py -i "minecraft:bread,minecraft:golden_carrot" -o remove_food_recipes.js

  3. Kết hợp cả mod và item:
     python gen_remove_recipes.py -m "wom,ironchest" -i "minecraft:diamond_block" -o remove_custom.js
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
DEFAULT_OUT_DIR = os.path.join(SERVER_DIR, 'minecraft', 'recipes', 'removals')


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


def generate_js(mods: list, items: list, types: list, note: str = "") -> str:
    """Sinh mã JavaScript KubeJS chuẩn ServerEvents.recipes."""
    lines = [
        "// Tự động tạo bởi Recipe Remover Generator (gen_remove_recipes.py)",
        f"// Thời gian tạo: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
    ]
    if note:
        lines.append(f"// Ghi chú: {note}")
    lines.append("")
    lines.append("ServerEvents.recipes(event => {")
    lines.append("    console.log('[RecipeRemover] Đang áp dụng xóa công thức...');")
    lines.append("")

    if mods:
        lines.append("    // ==================================================")
        lines.append("    // 1. XÓA TOÀN BỘ CÔNG THỨC THEO MOD ID")
        lines.append("    // ==================================================")
        for mod_id in mods:
            lines.append(f"    event.remove({{ mod: '{mod_id}' }});")
        lines.append("")

    if types:
        lines.append("    // ==================================================")
        lines.append("    // 2. XÓA CÔNG THỨC THEO RECIPE TYPE")
        lines.append("    // ==================================================")
        for rec_type in types:
            lines.append(f"    event.remove({{ type: '{rec_type}' }});")
        lines.append("")

    if items:
        lines.append("    // ==================================================")
        lines.append("    // 3. XÓA CÔNG THỨC THEO TỪNG ITEM OUTPUT CỤ THỂ")
        lines.append("    // ==================================================")
        if len(items) > 10:
            lines.append("    const removedItems = [")
            for item in items:
                lines.append(f"        '{item}',")
            lines.append("    ];")
            lines.append("    removedItems.forEach(itemId => {")
            lines.append("        event.remove({ not: { mod: 'kubejs' }, output: itemId });")
            lines.append("    });")
        else:
            for item in items:
                lines.append(f"    event.remove({{ not: {{ mod: 'kubejs' }}, output: '{item}' }});")
        lines.append("")

    lines.append("    console.log('[RecipeRemover] Đã xóa công thức thành công!');")
    lines.append("});")
    lines.append("")
    return "\n".join(lines)


def resolve_output_path(out_arg: str) -> str:
    """Xác định đường dẫn lưu file JS đầy đủ."""
    if not out_arg:
        out_arg = "remove_recipes_generated.js"
    if os.path.isabs(out_arg):
        return out_arg
    if os.path.dirname(out_arg) == '':
        return os.path.join(DEFAULT_OUT_DIR, out_arg)
    return os.path.abspath(os.path.join(KUBEJS_DIR, out_arg))


def main():
    parser = argparse.ArgumentParser(
        description="KubeJS Recipe Remover Generator",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument('-m', '--mods', nargs='*', help="Danh sách Mod ID cần xóa (phân tách bởi dấu phẩy hoặc khoảng trắng)")
    parser.add_argument('-i', '--items', nargs='*', help="Danh sách Item ID cần xóa công thức (phân tách bởi dấu phẩy hoặc khoảng trắng)")
    parser.add_argument('-t', '--types', nargs='*', help="Recipe Types cần xóa (vd: minecraft:smithing_trim)")
    parser.add_argument('-o', '--out', '--output', help="Đường dẫn file đầu ra (.js)")
    parser.add_argument('--note', default="", help="Ghi chú đính kèm ở đầu file JS")
    parser.add_argument('-c', '--config', help="File JSON cấu hình xóa (nếu có)")

    args = parser.parse_args()

    mods = []
    items = []
    types = []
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
        types = parse_list(cfg.get('types', []))
        out_path = out_path or cfg.get('output_path')
        note = note or cfg.get('note', '')
    else:
        mods = parse_list(args.mods)
        items = parse_list(args.items)
        types = parse_list(args.types)

    if not mods and not items and not types:
        print("[!] Lỗi: Bạn cần cung cấp ít nhất một trong các tham số --mods, --items hoặc --types!")
        print("    Ví dụ: python gen_remove_recipes.py -m wom -o remove_wom.js")
        sys.exit(1)

    target_file = resolve_output_path(out_path)
    os.makedirs(os.path.dirname(target_file), exist_ok=True)

    js_content = generate_js(mods, items, types, note)
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print("=" * 65)
    print("[OK] ĐÃ SINH FILE XÓA CÔNG THỨC THÀNH CÔNG!")
    print(f"📁 File đích : {target_file}")
    if mods:
        print(f"📦 Mod IDs   : {', '.join(mods)}")
    if items:
        print(f"🗡️ Items     : {len(items)} items")
    if types:
        print(f"⚙️ Types     : {', '.join(types)}")
    print("=" * 65)


if __name__ == '__main__':
    main()
