#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_staged_recipe.py
--------------------
CLI tool CHUYÊN BIỆT sinh công thức chế tạo mới có gắn kèm Stage (Recipe Stages).
Tuân thủ nguyên tắc Đơn Trách Nhiệm (Single Responsibility):
  - KHÔNG kiêm nhiệm việc xóa công thức (xóa đã có gen_remove_recipes.py đảm nhiệm).
  - Tự động kiểm duyệt tên Stage: Bắt buộc chuẩn hóa 'stage_craft_<mod>_<tên>'.
  - Hỗ trợ công thức Shaped (có khuôn) hoặc Shapeless (không khuôn).
  - Tự động bọc kiểm tra Platform.isLoaded(modid) an toàn.

Cách dùng:
  1. Công thức Shaped (Có khuôn):
     python gen_staged_recipe.py -o "epicfight:uchigatana" -p "GDG,GDG,GLG" -k "G=minecraft:gold_ingot D=minecraft:diamond L=minecraft:lava_bucket" -s "stage_craft_epicfight_uchigatana" -f "add_uchigatana.js"

  2. Tự động suy ra tên Stage chuẩn nếu không truyền -s:
     python gen_staged_recipe.py -o "wom:torment" -p " A , B , C " -k "A=minecraft:nether_star B=kubejs:ancient_scroll C=minecraft:blaze_rod" -f "add_torment.js"

  3. Công thức Shapeless (Không khuôn):
     python gen_staged_recipe.py -o "kubejs:dragon_bone_ingot" --shapeless -i "block_factorys_bosses:dragon_bone,kubejs:nidg_ingot" -s "stage_craft_kubejs_dragon_bone_ingot" -f "add_dragon_ingot.js"

  4. Nạp từ file JSON cấu hình:
     python gen_staged_recipe.py -c staged_recipes_config.json
"""

import os
import sys
import re
import json
import argparse
from datetime import datetime

# Thiết lập encoding UTF-8 cho Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))

VALID_STAGE_REGEX = re.compile(r'^stage_craft_[a-z0-9_]+$')


def make_standard_stage(item_id: str) -> str:
    """Tự động suy ra tên stage chuẩn từ item_id."""
    clean = item_id.strip().lower().replace(':', '_')
    return f"stage_craft_{clean}"


def validate_stage(stage_name: str) -> tuple[bool, str]:
    """Kiểm tra tên stage có đạt chuẩn công thức hay không."""
    if not stage_name:
        return False, "Tên stage rỗng"
    if ' ' in stage_name:
        return False, "Stage không được chứa khoảng trắng"
    if any(c.isupper() for c in stage_name):
        return False, "Stage không được viết hoa (bắt buộc 100% chữ thường)"
    if not stage_name.startswith('stage_craft_'):
        return False, "Stage công thức bắt buộc phải bắt đầu bằng tiền tố 'stage_craft_'"
    if not VALID_STAGE_REGEX.match(stage_name):
        return False, "Stage chỉ được chứa chữ thường a-z, số 0-9 và dấu gạch dưới '_'"
    return True, "Hợp lệ"


def parse_keys_arg(keys_input) -> dict:
    """Phân tích chuỗi K=item thành dict: {'K': 'item'}."""
    res = {}
    if not keys_input:
        return res
    if isinstance(keys_input, dict):
        return keys_input
    
    tokens = []
    if isinstance(keys_input, list):
        for item in keys_input:
            tokens.extend(item.split())
    else:
        tokens = str(keys_input).split()

    for token in tokens:
        if '=' in token:
            k, v = token.split('=', 1)
            res[k.strip()] = v.strip()
    return res


def parse_ingredients_arg(ing_input) -> list:
    """Phân tích danh sách nguyên liệu cho shapeless."""
    if not ing_input:
        return []
    if isinstance(ing_input, list):
        res = []
        for x in ing_input:
            res.extend([p.strip() for p in str(x).split(',') if p.strip()])
        return res
    return [p.strip() for p in str(ing_input).split(',') if p.strip()]


def generate_js_content(recipe_data: dict) -> str:
    """Sinh mã JavaScript KubeJS ServerEvents.recipes chuẩn chỉnh."""
    out_item = recipe_data['output']
    modid = out_item.split(':')[0] if ':' in out_item else 'minecraft'
    stage = recipe_data['stage']
    rec_id = recipe_data.get('id') or f"kubejs:craft_{out_item.replace(':', '_')}"
    is_shapeless = recipe_data.get('shapeless', False)

    lines = [
        "// Tự động tạo bởi Staged Recipe Generator (gen_staged_recipe.py)",
        f"// Thời gian tạo: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        f"// Mục đích: Thêm công thức chế tạo cho {out_item} gắn Stage: {stage}",
        "",
        "ServerEvents.recipes(event => {",
    ]

    if modid != 'minecraft' and modid != 'kubejs':
        lines.append(f"    if (!Platform.isLoaded('{modid}')) return;")
        lines.append("")

    if is_shapeless:
        # Shapeless Recipe
        ingredients = recipe_data.get('ingredients', [])
        lines.append(f"    event.shapeless('{out_item}', [")
        for idx, ing in enumerate(ingredients):
            comma = "," if idx < len(ingredients) - 1 else ""
            lines.append(f"        '{ing}'{comma}")
        lines.append("    ])")
    else:
        # Shaped Recipe
        pattern = recipe_data.get('pattern', [])
        keys = recipe_data.get('keys', {})
        lines.append(f"    event.shaped('{out_item}', [")
        for idx, row in enumerate(pattern):
            comma = "," if idx < len(pattern) - 1 else ""
            lines.append(f"        '{row}'{comma}")
        lines.append("    ], {")
        key_items = list(keys.items())
        for idx, (k, v) in enumerate(key_items):
            comma = "," if idx < len(key_items) - 1 else ""
            lines.append(f"        {k}: '{v}'{comma}")
        lines.append("    })")

    lines.append(f"    .id('{rec_id}')")
    lines.append(f"    .stage('{stage}');")
    lines.append("")
    lines.append("    // Đồng bộ RecipeStages hiển thị chuẩn trên JEI/REI")
    lines.append("    if (event.recipes && event.recipes.recipestages) {")
    lines.append("        try {")
    lines.append(f"            event.recipes.recipestages.setRecipeStage('{stage}', '{rec_id}');")
    lines.append("        } catch (e) {}")
    lines.append("    }")
    lines.append("});")
    lines.append("")
    return "\n".join(lines)


def resolve_file_path(filename: str, modid: str) -> str:
    """Xác định đường dẫn file đầu ra chuẩn: server_scripts / <modid> / recipes / <filename>"""
    server_dir = os.path.join(KUBEJS_DIR, 'server_scripts')
    if not filename:
        filename = f"add_{modid}_recipe.js"
    if os.path.isabs(filename):
        return filename
    if os.path.dirname(filename) == '':
        return os.path.join(server_dir, modid, 'recipes', filename)
    return os.path.abspath(os.path.join(KUBEJS_DIR, filename))


def main():
    parser = argparse.ArgumentParser(
        description="Staged Recipe Generator (Sinh công thức gắn Stage)",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument('-o', '--output', help="Item đầu ra (vd: 'epicfight:uchigatana')")
    parser.add_argument('-s', '--stage', help="Tên Stage (vd: 'stage_craft_epicfight_uchigatana'). Tự suy ra nếu bỏ trống")
    parser.add_argument('-p', '--pattern', help="Khuôn shaped 3 dòng cách nhau bởi dấu phẩy (vd: 'GDG,GDG,GLG')")
    parser.add_argument('-k', '--keys', nargs='*', help="Các cặp phím ký tự nguyên liệu (vd: G=minecraft:gold_ingot D=minecraft:diamond)")
    parser.add_argument('--shapeless', action='store_true', help="Công thức không định hình (Shapeless)")
    parser.add_argument('-i', '--ingredients', nargs='*', help="Danh sách nguyên liệu cho shapeless (phân tách bởi dấu phẩy hoặc khoảng trắng)")
    parser.add_argument('--id', help="Recipe ID tùy chỉnh (mặc định: kubejs:craft_<item>)")
    parser.add_argument('-f', '--file', help="Tên file hoặc đường dẫn lưu file JS đầu ra")
    parser.add_argument('-c', '--config', help="File JSON cấu hình nếu muốn sinh nhiều công thức cùng lúc")

    args = parser.parse_args()

    recipes_to_build = []

    if args.config:
        cfg_file = os.path.abspath(args.config)
        if not os.path.exists(cfg_file):
            print(f"[!] Không tìm thấy file config: {cfg_file}")
            sys.exit(1)
        with open(cfg_file, 'r', encoding='utf-8') as f:
            cfg_data = json.load(f)
        for item in cfg_data if isinstance(cfg_data, list) else [cfg_data]:
            recipes_to_build.append(item)
    elif args.output:
        stage = args.stage or make_standard_stage(args.output)
        pattern = [row.strip() for row in args.pattern.split(',')] if args.pattern else ["   ", "   ", "   "]
        keys = parse_keys_arg(args.keys)
        ingredients = parse_ingredients_arg(args.ingredients)

        recipes_to_build.append({
            'output': args.output.strip(),
            'stage': stage.strip(),
            'shapeless': args.shapeless,
            'pattern': pattern,
            'keys': keys,
            'ingredients': ingredients,
            'id': args.id,
            'file': args.file
        })
    else:
        print("[!] Lỗi: Bạn cần cung cấp tham số --output (-o) hoặc nạp file cấu hình qua --config (-c)!")
        print("    Ví dụ: python gen_staged_recipe.py -o 'epicfight:uchigatana' -p 'GDG,GDG,GLG' -k 'G=minecraft:gold_ingot D=minecraft:diamond L=minecraft:lava_bucket'")
        sys.exit(1)

    print("=" * 70)
    print("🔨 [RECIPE GENERATOR] BẮT ĐẦU SINH CÔNG THỨC GẮN STAGE...")
    print("=" * 70)

    for rec in recipes_to_build:
        out_item = rec.get('output', '')
        stage_name = rec.get('stage') or make_standard_stage(out_item)
        rec['stage'] = stage_name

        # Kiểm tra linter tên Stage
        is_valid, reason = validate_stage(stage_name)
        if not is_valid:
            print(f"\n❌ [TỪ CHỐI TẠO] Stage '{stage_name}' không hợp lệ: {reason}")
            print("   Bắt buộc theo chuẩn: stage_craft_<mod>_<tên_món> (chữ thường, không dấu cách).")
            sys.exit(1)

        modid = out_item.split(':')[0] if ':' in out_item else 'minecraft'
        target_file = resolve_file_path(rec.get('file', ''), modid)
        os.makedirs(os.path.dirname(target_file), exist_ok=True)

        js_code = generate_js_content(rec)
        with open(target_file, 'w', encoding='utf-8') as f:
            f.write(js_code)

        print(f"✅ Đã sinh thành công công thức cho: {out_item}")
        print(f"   📜 Gắn Stage : {stage_name}")
        print(f"   📁 File lưu   : {target_file}")
        print("-" * 70)

    print("=" * 70)
    print("[HOÀN TẤT] TẤT CẢ CÔNG THỨC ĐÃ ĐƯỢC TẠO CHUẨN KÈM THEO STAGE!")
    print("=" * 70)


if __name__ == '__main__':
    main()
