#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
EntityJS Attribute Generator
Tự động sinh file KubeJS Startup Scripts để chỉnh sửa chỉ số quái vật/boss qua EntityJS.

Sử dụng:
  1. CLI trực tiếp cho 1 hoặc nhiều quái chung chỉ số:
     python gen_entity_attributes.py -o modify_the_knight.js -m "epic_mobs:the_knight" -s hp=500 armor=35 atk=22

     python gen_entity_attributes.py -o modify_minibosses.js -m "epic_mobs:hypo_fight,epic_mobs:frostgeneral,epic_mobs:mutant" -s hp=250 armor=30

  2. Nạp từ file JSON cấu hình cho cả danh sách:
     python gen_entity_attributes.py -c boss_config.json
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
# Tìm KUBEJS_DIR
KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
STARTUP_DIR = os.path.join(KUBEJS_DIR, 'startup_scripts')
DEFAULT_OUT_DIR = os.path.join(STARTUP_DIR, 'minecraft', 'modifications', 'entity_attributes')

# Bản đồ ánh xạ từ viết tắt sang Minecraft Attribute ID chuẩn
ATTRIBUTE_MAP = {
    'hp': 'minecraft:generic.max_health',
    'health': 'minecraft:generic.max_health',
    'max_health': 'minecraft:generic.max_health',
    
    'atk': 'minecraft:generic.attack_damage',
    'attack': 'minecraft:generic.attack_damage',
    'damage': 'minecraft:generic.attack_damage',
    'attack_damage': 'minecraft:generic.attack_damage',
    
    'armor': 'minecraft:generic.armor',
    'def': 'minecraft:generic.armor',
    'defense': 'minecraft:generic.armor',
    
    'toughness': 'minecraft:generic.armor_toughness',
    'armor_toughness': 'minecraft:generic.armor_toughness',
    
    'speed': 'minecraft:generic.movement_speed',
    'move_speed': 'minecraft:generic.movement_speed',
    'movement_speed': 'minecraft:generic.movement_speed',
    
    'kb': 'minecraft:generic.knockback_resistance',
    'kb_res': 'minecraft:generic.knockback_resistance',
    'knockback': 'minecraft:generic.knockback_resistance',
    'knockback_res': 'minecraft:generic.knockback_resistance',
    'knockback_resistance': 'minecraft:generic.knockback_resistance',
    
    'follow_range': 'minecraft:generic.follow_range',
    'attack_speed': 'minecraft:generic.attack_speed',
    'attack_knockback': 'minecraft:generic.attack_knockback'
}

def resolve_attribute_id(attr_key: str) -> str:
    """Chuyển đổi key viết tắt sang Attribute ID đầy đủ."""
    k = attr_key.strip().lower()
    if k in ATTRIBUTE_MAP:
        return ATTRIBUTE_MAP[k]
    # Nếu người dùng nhập thẳng ID (vd: epicfight:stamina hoặc minecraft:...)
    if ':' in attr_key:
        return attr_key.strip()
    return f"minecraft:generic.{k}"

def parse_stats_pairs(stat_pairs: list) -> dict:
    """Phân tích các cặp key=value (vd: hp=500 armor=35 atk=22)."""
    res = {}
    for pair in stat_pairs:
        if '=' not in pair:
            print(f"⚠️ Cảnh báo: Bỏ qua tham số không hợp lệ '{pair}' (phải có dạng key=value)")
            continue
        k, v = pair.split('=', 1)
        try:
            val = float(v.strip())
            attr_id = resolve_attribute_id(k)
            res[attr_id] = val
        except ValueError:
            print(f"⚠️ Cảnh báo: Giá trị '{v}' của '{k}' không phải là số hợp lệ!")
    return res

def generate_js_content(groups: list, header_comment: str = "") -> str:
    """Sinh nội dung file JavaScript chuẩn EntityJSEvents.attributes."""
    lines = [
        "// Tự động tạo bởi EntityJS Attribute Generator (gen_entity_attributes.py)",
        f"// Thời gian tạo: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
    ]
    if header_comment:
        lines.append(f"// Ghi chú: {header_comment}")
    
    lines.append("")
    lines.append("EntityJSEvents.attributes(event => {")
    lines.append("")

    for g in groups:
        mobs = g.get('mobs', [])
        stats = g.get('stats', {})
        note = g.get('note', '')

        if not mobs or not stats:
            continue

        if note:
            lines.append(f"    // --- {note} ---")

        for mob_id in mobs:
            lines.append(f"    // {mob_id}")
            lines.append(f"    event.modify('{mob_id}', builder => {{")
            for attr_id, val in stats.items():
                val_str = f"{val:.1f}" if isinstance(val, float) else f"{float(val):.1f}"
                lines.append(f"        builder.add('{attr_id}', {val_str});")
            lines.append("    });")
            lines.append("")

    lines.append("});")
    lines.append("")
    return "\n".join(lines)

def resolve_target_file(output_path: str, namespace: str = 'minecraft') -> str:
    """Xác định đường dẫn file đầu ra tuyệt đối theo đúng namespace của mob."""
    if os.path.isabs(output_path):
        return output_path
    
    # Nếu người dùng chỉ gõ tên file (vd: modify_arachne_attributes.js)
    if os.path.dirname(output_path) == '':
        if namespace and namespace != 'minecraft':
            out_dir = os.path.join(STARTUP_DIR, namespace, 'modifications')
        else:
            out_dir = DEFAULT_OUT_DIR
        return os.path.join(out_dir, output_path)
    
    # Nếu truyền relative path
    return os.path.abspath(os.path.join(KUBEJS_DIR, output_path))

def main():
    parser = argparse.ArgumentParser(description="EntityJS Attribute Generator")
    parser.add_argument('-o', '--output', help="Tên file hoặc đường dẫn file đầu ra (.js)")
    parser.add_argument('-m', '--mobs', '--entity', dest='mobs', help="Danh sách ID quái vật, phân tách bởi dấu phẩy (vd: 'epicfight_arachne:arachne')")
    parser.add_argument('-s', '--stats', nargs='*', default=[], help="Các cặp chỉ số (vd: hp=1600 atk=20 armor=20)")
    parser.add_argument('--hp', type=float, help="Thiết lập Max HP (ví dụ: --hp 1600)")
    parser.add_argument('--atk', type=float, help="Thiết lập Attack Damage (ví dụ: --atk 20)")
    parser.add_argument('--armor', type=float, help="Thiết lập Armor (ví dụ: --armor 20)")
    parser.add_argument('-c', '--config', help="File JSON chứa toàn bộ cấu hình nhóm boss")
    parser.add_argument('--note', default="", help="Ghi chú đính kèm trong file JS")
    args = parser.parse_args()

    groups = []
    output_path = args.output
    header_comment = args.note
    detected_ns = 'minecraft'

    # Chế độ 1: Đọc từ JSON Config
    if args.config:
        config_file = os.path.abspath(args.config)
        if not os.path.exists(config_file):
            print(f"❌ Không tìm thấy file config: {config_file}")
            sys.exit(1)
            
        with open(config_file, 'r', encoding='utf-8') as f:
            cfg = json.load(f)
            
        if not output_path:
            output_path = cfg.get('output_path', 'modify_generated_attributes.js')
        header_comment = cfg.get('description', header_comment)
        
        for item in cfg.get('groups', []):
            mobs = item.get('mobs', [])
            raw_stats = item.get('stats', {})
            resolved_stats = {}
            for k, v in raw_stats.items():
                resolved_stats[resolve_attribute_id(k)] = float(v)
            groups.append({
                'mobs': mobs,
                'stats': resolved_stats,
                'note': item.get('note', '')
            })

    # Chế độ 2: Đọc từ tham số CLI
    elif args.mobs:
        mob_list = [m.strip() for m in args.mobs.split(',') if m.strip()]
        first_mob = mob_list[0]
        if ':' in first_mob:
            parts = first_mob.split(':')
            detected_ns = parts[0]
            entity_name = parts[-1]
        else:
            entity_name = first_mob

        if not output_path:
            output_path = f"modify_{entity_name}_attributes.js"
            
        parsed_stats = parse_stats_pairs(args.stats)
        # Bổ sung các cờ trực tiếp nếu có
        if args.hp is not None:
            parsed_stats[resolve_attribute_id('hp')] = args.hp
        if args.atk is not None:
            parsed_stats[resolve_attribute_id('atk')] = args.atk
        if args.armor is not None:
            parsed_stats[resolve_attribute_id('armor')] = args.armor

        if not parsed_stats:
            print("❌ Cảnh báo: Chưa cung cấp chỉ số nào (dùng -s hp=1600 atk=20 hoặc --hp 1600 --atk 20)")
            sys.exit(1)

        groups.append({
            'mobs': mob_list,
            'stats': parsed_stats,
            'note': args.note
        })
    else:
        print("❌ Thiếu tham số!")
        print("Cách dùng 1: python gen_entity_attributes.py -m 'epicfight_arachne:arachne' -s hp=1600 atk=20")
        print("Cách dùng 2: python gen_entity_attributes.py -c boss_config.json")
        sys.exit(1)

    # Render JavaScript
    target_file = resolve_target_file(output_path, namespace=detected_ns)
    os.makedirs(os.path.dirname(target_file), exist_ok=True)
    
    js_content = generate_js_content(groups, header_comment)
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print("=" * 65)
    print("✅ ĐÃ SINH FILE JAVASCRIPT THÀNH CÔNG!")
    print(f"📁 Đường dẫn: {target_file}")
    print(f"👾 Tổng số nhóm quái cấu hình: {len(groups)}")
    print("=" * 65)

if __name__ == '__main__':
    main()
