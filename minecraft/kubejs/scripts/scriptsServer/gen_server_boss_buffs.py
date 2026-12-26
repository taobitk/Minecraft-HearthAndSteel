#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Server Script Boss Buff & Effects Generator
Tự động sinh file KubeJS Server Scripts để cấp hiệu ứng Potion (Hồi phục, Tốc độ, Kháng sát thương...)
hoặc Scoreboard Tags cho Boss / Quái vật khi xuất hiện.

Sử dụng:
  1. CLI trực tiếp:
     python gen_server_boss_buffs.py -o mech_boss_regen.py -m "epic_mobs:the_knight" -e regen=1

  2. Nạp từ JSON:
     python gen_server_boss_buffs.py -c boss_effects_config.json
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
DEFAULT_OUT_DIR = os.path.join(SERVER_DIR, 'minecraft', 'mechanics', 'mobs')

EFFECT_MAP = {
    'regen': 'minecraft:regeneration',
    'regeneration': 'minecraft:regeneration',
    'res': 'minecraft:resistance',
    'resistance': 'minecraft:resistance',
    'speed': 'minecraft:speed',
    'strength': 'minecraft:strength',
    'str': 'minecraft:strength',
    'fire_res': 'minecraft:fire_resistance',
    'fire_resistance': 'minecraft:fire_resistance',
    'glowing': 'minecraft:glowing',
    'absorption': 'minecraft:absorption',
    'invisibility': 'minecraft:invisibility'
}

def resolve_effect_id(key: str) -> str:
    k = key.strip().lower()
    if k in EFFECT_MAP:
        return EFFECT_MAP[k]
    if ':' in key:
        return key.strip()
    return f"minecraft:{k}"

def generate_js_content(groups: list, header_comment: str = "", show_particles: bool = True) -> str:
    lines = [
        "// Tự động tạo bởi Server Script Boss Buff Generator (gen_server_boss_buffs.py)",
        f"// Thời gian tạo: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
    ]
    if header_comment:
        lines.append(f"// Ghi chú: {header_comment}")
    
    lines.append("")
    lines.append("function applyBossBuffs(entity) {")
    lines.append("    if (!entity || !entity.isLiving() || entity.isPlayer()) return;")
    lines.append("    let entityType = String(entity.type);")
    lines.append("")

    for g in groups:
        mobs = g.get('mobs', [])
        effects = g.get('effects', {})
        tags = g.get('tags', [])
        note = g.get('note', '')

        if not mobs:
            continue

        if note:
            lines.append(f"    // --- {note} ---")

        if len(mobs) == 1:
            condition = f"entityType === '{mobs[0]}'"
        else:
            mobs_str = ", ".join([f"'{m}'" for m in mobs])
            condition = f"[{mobs_str}].includes(entityType)"

        lines.append(f"    if ({condition}) {{")
        for t in tags:
            lines.append(f"        entity.addTag('{t}');")
        for eff_id, lvl in effects.items():
            # Trong Minecraft amplifier bắt đầu từ 0 (Lv1 = 0, Lv2 = 1)
            amp = max(0, int(lvl) - 1)
            # Duration dài (2,000,000,000 ticks)
            ptcl = "true" if show_particles else "false"
            lines.append(f"        if (!entity.potionEffects.isActive('{eff_id}')) {{")
            lines.append(f"            entity.potionEffects.add('{eff_id}', 2000000000, {amp}, false, {ptcl});")
            lines.append("        }")
        lines.append("    }")
        lines.append("")

    lines.append("}")
    lines.append("")
    lines.append("EntityEvents.spawned(event => {")
    lines.append("    applyBossBuffs(event.entity);")
    lines.append("});")
    lines.append("")
    lines.append("EntityEvents.hurt(event => {")
    lines.append("    applyBossBuffs(event.entity);")
    lines.append("});")
    lines.append("")
    return "\n".join(lines)

def resolve_target_file(output_path: str) -> str:
    if os.path.isabs(output_path):
        return output_path
    if os.path.dirname(output_path) == '':
        return os.path.join(DEFAULT_OUT_DIR, output_path)
    return os.path.abspath(os.path.join(KUBEJS_DIR, output_path))

def main():
    parser = argparse.ArgumentParser(description="Server Script Boss Buff Generator")
    parser.add_argument('-o', '--output', help="Tên file hoặc đường dẫn file đầu ra (.js)")
    parser.add_argument('-m', '--mobs', help="Danh sách ID quái vật, phân tách bởi dấu phẩy")
    parser.add_argument('-e', '--effects', nargs='*', help="Các cặp hiệu ứng (vd: regen=2 res=1)")
    parser.add_argument('-t', '--tags', nargs='*', default=[], help="Danh sách tag cần gắn (vd: boss_lv2)")
    parser.add_argument('-c', '--config', help="File JSON chứa toàn bộ cấu hình")
    parser.add_argument('--note', default="", help="Ghi chú đính kèm")
    args = parser.parse_args()

    groups = []
    output_path = args.output
    header_comment = args.note

    if args.config:
        config_file = os.path.abspath(args.config)
        if not os.path.exists(config_file):
            print(f"❌ Không tìm thấy file config: {config_file}")
            sys.exit(1)
            
        with open(config_file, 'r', encoding='utf-8') as f:
            cfg = json.load(f)
            
        if not output_path:
            output_path = cfg.get('output_path', 'mech_boss_buffs.js')
        header_comment = cfg.get('description', header_comment)
        
        for item in cfg.get('groups', []):
            mobs = item.get('mobs', [])
            raw_effs = item.get('effects', {})
            resolved_effs = {resolve_effect_id(k): int(v) for k, v in raw_effs.items()}
            groups.append({
                'mobs': mobs,
                'effects': resolved_effs,
                'tags': item.get('tags', []),
                'note': item.get('note', '')
            })
    elif args.mobs:
        if not output_path:
            output_path = "mech_boss_buffs.js"
        mob_list = [m.strip() for m in args.mobs.split(',') if m.strip()]
        resolved_effs = {}
        if args.effects:
            for pair in args.effects:
                if '=' in pair:
                    k, v = pair.split('=', 1)
                    resolved_effs[resolve_effect_id(k)] = int(v)
        groups.append({
            'mobs': mob_list,
            'effects': resolved_effs,
            'tags': args.tags,
            'note': args.note
        })
    else:
        print("❌ Thiếu tham số!")
        sys.exit(1)

    target_file = resolve_target_file(output_path)
    os.makedirs(os.path.dirname(target_file), exist_ok=True)
    
    js_content = generate_js_content(groups, header_comment)
    with open(target_file, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print("=" * 65)
    print("✅ ĐÃ SINH FILE SERVER SCRIPT THÀNH CÔNG!")
    print(f"📁 Đường dẫn: {target_file}")
    print("=" * 65)

if __name__ == '__main__':
    main()
