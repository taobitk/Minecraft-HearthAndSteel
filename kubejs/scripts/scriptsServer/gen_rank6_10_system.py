#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_rank6_10_system.py
-----------------------
Hệ thống tự động hóa toàn diện cho Vũ Khí Rank 6 - 10:
  1. Xóa loot toàn cầu cho TOÀN BỘ 167 vũ khí từ Rank 1 đến Rank 10 (loot_remove_rank1_10_weapons.js).
  2. Tạo cơ chế Gacha Cổ Thư Rèn Đúc (kubejs:ancient_scroll) cho 35 Dòng Vũ Khí Rank 6 - 10.
  3. Sinh và chuẩn hóa các file công thức chế tạo cho toàn bộ 35 Dòng Vũ Khí Rank 6 - 10 (áp dụng đúng công thức bạn đã chốt).
  4. Đồng bộ 100% vào RecipeStages (lock_rank6_10_stages.js) theo chuẩn 'taobitk'.
"""

import os
import sys
import json
from datetime import datetime

if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
SERVER_SCRIPTS_DIR = os.path.join(KUBEJS_DIR, 'server_scripts')
NHAP_DIR = os.path.join(KUBEJS_DIR, '..', 'nhap')
DS_VU_KHI_PATH = os.path.join(NHAP_DIR, 'ds_vu_khi.json')

# 35 DÒNG VŨ KHÍ RANK 6 - 10
ANCIENT_RECIPE_STAGES = [
    {"id": "stage_craft_cdmoveset_enhanced_greatsword", "name": "Enhanced Greatsword", "desc": "Đại Kiếm Cường Hóa (Rank 6 - 6 bậc)"},
    {"id": "stage_craft_cdmoveset_enhanced_longsword", "name": "Enhanced Longsword", "desc": "Trường Kiếm Cường Hóa (Rank 8 - 6 bậc)"},
    {"id": "stage_craft_cdmoveset_enhanced_spear", "name": "Enhanced Spear", "desc": "Trường Thương Cường Hóa (Rank 7 - 6 bậc)"},
    {"id": "stage_craft_cdmoveset_enhanced_tachi", "name": "Enhanced Tachi", "desc": "Đại Đao Cường Hóa (Rank 7 - 6 bậc)"},
    {"id": "stage_craft_efn_feral_claw", "name": "Feral Claw", "desc": "Vuốt Dã Thú (Rank 10)"},
    {"id": "stage_craft_epicfight_greatsword", "name": "Greatsword", "desc": "Trọng Kiếm Epic Fight (Rank 6 - 6 bậc)"},
    {"id": "stage_craft_epicfight_longsword", "name": "Longsword", "desc": "Trường Kiếm Epic Fight (Rank 7 - 6 bậc)"},
    {"id": "stage_craft_epicfight_spear", "name": "Spear", "desc": "Trường Thương Epic Fight (Rank 6 - 6 bậc)"},
    {"id": "stage_craft_epicfight_tachi", "name": "Tachi", "desc": "Đại Đao Epic Fight (Rank 6 - 6 bậc)"},
    {"id": "stage_craft_epicfightx_eternal_night_scythe", "name": "Eternal Night Scythe", "desc": "Lưỡi Hái Vĩnh Dạ (Rank 6)"},
    {"id": "stage_craft_simplyswords_chakram", "name": "Chakram", "desc": "Nguyệt Luân Chakram (Rank 7 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_claymore", "name": "Claymore", "desc": "Đại Kiếm Claymore (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_cutlass", "name": "Cutlass", "desc": "Hải Tặc Đao (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_dormant_relic", "name": "Dormant Relic", "desc": "Cổ Vật Thức Tỉnh (Rank 8 - 5 món Di Tích)"},
    {"id": "stage_craft_simplyswords_glaive", "name": "Glaive", "desc": "Trường Đao Glaive (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_greataxe", "name": "Greataxe", "desc": "Đại Rìu Chiến (Rank 6 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_greathammer", "name": "Greathammer", "desc": "Đại Búa Chiến (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_halberd", "name": "Halberd", "desc": "Trường Kích Halberd (Rank 6 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_katana", "name": "Katana", "desc": "Kiếm Nhật Katana (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_longsword", "name": "Longsword", "desc": "Trường Kiếm Simply (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_rapier", "name": "Rapier", "desc": "Liễu Kiếm Rapier (Rank 7 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_scythe", "name": "Scythe", "desc": "Tử Thần Hái Scythe (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_spear", "name": "Spear", "desc": "Thương Simply (Rank 7 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_sword_on_a_stick", "name": "Sword on a Stick", "desc": "Kiếm Gắn Que (Rank 7)"},
    {"id": "stage_craft_simplyswords_twinblade", "name": "Twinblade", "desc": "Song Đầu Kiếm (Rank 9 - 4 bậc)"},
    {"id": "stage_craft_simplyswords_warglaive", "name": "Warglaive", "desc": "Chiến Đao Warglaive (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_wom_clawed_gauntlet", "name": "Clawed Gauntlet", "desc": "Găng Vuốt Quỷ Jabberwocky (Rank 10)"},
    {"id": "stage_craft_wom_greataxe", "name": "Greataxe", "desc": "Chiến Phủ WoM (Rank 8 - 4 bậc)"},
    {"id": "stage_craft_wom_hollow_longsword", "name": "Hollow Longsword", "desc": "Hư Không Kiếm (Rank 8)"},
    {"id": "stage_craft_wom_nova", "name": "Nova", "desc": "Tinh Thể Tân Tinh (Rank 10)"},
    {"id": "stage_craft_wom_orbit", "name": "Orbit", "desc": "Quỹ Đạo Luân (Rank 8)"},
    {"id": "stage_craft_wom_staff", "name": "Staff", "desc": "Pháp Trượng WoM (Rank 8 - 6 bậc)"},
    {"id": "stage_craft_epic_mobs_frost_edge", "name": "Frost Edge", "desc": "Song Kiếm Băng (Rank 8)"},
    {"id": "stage_craft_epic_mobs_bronzebasher", "name": "Bronzebasher", "desc": "Chùy Đồng (Rank 8)"},
    {"id": "stage_craft_epic_mobs_emerald_machete", "name": "Emerald Machete", "desc": "Mã Tấu Lục Bảo (Rank 8)"}
]


# 1. TẠO LOOT REMOVER CHO TOÀN BỘ RANK 1 - 10
def generate_loot_removal_all_ranks():
    with open(DS_VU_KHI_PATH, 'r', encoding='utf-8') as f:
        data = json.load(f)

    all_weapon_items = []
    for x in data:
        try:
            r = float(x.get('rank', 0))
            if 1.0 <= r <= 10.0:
                for m in x.get('members', []):
                    iid = m.get('item_id')
                    if iid and iid not in all_weapon_items:
                        all_weapon_items.append(iid)
        except Exception:
            pass

    out_file = os.path.join(SERVER_SCRIPTS_DIR, 'minecraft', 'loot_tables', 'loot_remove_rank1_10_weapons.js')
    os.makedirs(os.path.dirname(out_file), exist_ok=True)

    items_formatted = ",\n        ".join([f"'{item}'" for item in all_weapon_items])

    content = f"""// server_scripts/minecraft/loot_tables/loot_remove_rank1_10_weapons.js
// Tự động tạo bởi gen_rank6_10_system.py lúc: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
// Mục đích: Xóa sạch toàn bộ loot rơi ra từ rương, mob, câu cá... của TẤT CẢ vũ khí Rank 1 - 10 ({len(all_weapon_items)} món).

LootJS.modifiers(event => {{
    console.log('[LootRemover] Đang áp dụng bộ lọc xóa loot toàn bộ vũ khí Rank 1 - 10...');

    let globalModifier = event.addLootTableModifier(/.*/);

    globalModifier.removeLoot([
        {items_formatted}
    ]);

    console.log('[LootRemover] Đã xóa loot thành công cho {len(all_weapon_items)} vũ khí Rank 1 - 10!');
}});
"""
    with open(out_file, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✅ [1/4] Đã tạo file xóa loot toàn cục (Rank 1 - 10): {out_file} ({len(all_weapon_items)} món)")

    old_file = os.path.join(SERVER_SCRIPTS_DIR, 'minecraft', 'loot_tables', 'loot_remove_rank1_5_weapons.js')
    if os.path.exists(old_file):
        os.remove(old_file)
        print(f"   🧹 Đã dọn dẹp file cũ: {old_file}")


# 2. TẠO CƠ CHẾ GACHA CỔ THƯ RÈN ĐÚC (kubejs:ancient_scroll)
def generate_ancient_scroll_gacha():
    out_file = os.path.join(SERVER_SCRIPTS_DIR, 'kubejs', 'mechanics', 'ancient_scroll_gacha.js')
    os.makedirs(os.path.dirname(out_file), exist_ok=True)

    stages_json = json.dumps(ANCIENT_RECIPE_STAGES, indent=4, ensure_ascii=False)

    content = f"""// server_scripts/kubejs/mechanics/ancient_scroll_gacha.js
// -----------------------------------------------------------------
// Cơ chế Gacha mở khóa Recipe Stages cho Cổ Thư Rèn Đúc (kubejs:ancient_scroll)
// Quản lý trọn vẹn 35 DÒNG VŨ KHÍ Cổ Đại / Trung Cấp (Rank 6 - 10)
// Quy tắc: Lĩnh hội theo Dòng Vũ Khí (Weapon Family), 100% không trùng lặp!
// -----------------------------------------------------------------

const ANCIENT_RECIPE_STAGES = {stages_json};

ItemEvents.rightClicked('kubejs:ancient_scroll', event => {{
    let player = event.player;
    if (event.hand != 'MAIN_HAND') return;

    // 1. Lọc danh sách dòng vũ khí người chơi CHƯA học
    let unlearned = ANCIENT_RECIPE_STAGES.filter(s => !player.stages.has(s.id));

    // 2. Nếu đã lĩnh hội toàn bộ -> Hoàn trả, không tiêu thụ cổ thư
    if (unlearned.length === 0) {{
        player.tell(Text.of(`§6[Cổ Thư Rèn Đúc] §cBạn đã lĩnh hội toàn bộ ${{ANCIENT_RECIPE_STAGES.length}}/${{ANCIENT_RECIPE_STAGES.length}} dòng vũ khí Cổ Đại (Rank 6 - 10)!`));
        player.tell(Text.of('§7Không thể sử dụng thêm cổ thư này.'));
        player.playSound('minecraft:block.chest.locked', 1.0, 1.2);
        return;
    }}

    // 3. Chọn ngẫu nhiên 1 dòng vũ khí trong số chưa học (100% không trùng lặp)
    let chosenIndex = Math.floor(Math.random() * unlearned.length);
    let chosen = unlearned[chosenIndex];

    // 4. Mở khóa Stage cho người chơi (Bắn packet đồng bộ GameStages về Client & JEI)
    player.runCommandSilent(`gamestage add @s ${{chosen.id}}`);
    player.stages.add(chosen.id);

    // 5. Tiêu thụ 1 cổ thư & đặt hồi chiêu 1s
    event.item.count--;
    player.addItemCooldown('kubejs:ancient_scroll', 20);

    // 6. Hiệu ứng âm thanh & Thông báo giao diện
    player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 0.8);

    let learnedCount = ANCIENT_RECIPE_STAGES.length - unlearned.length + 1;
    player.tell(Text.of('§5══════════════════════════════════════════════'));
    player.tell(Text.of('§d📜 [Cổ Thư Rèn Đúc] §aLĩnh hội thành công bí thuật rèn đúc Cổ Đại:'));
    player.tell(Text.of(`   §f» §e§l${{chosen.name}} §7[${{chosen.desc}}]`));
    player.tell(Text.of(`§7Tiến độ Cổ Đại: §f${{learnedCount}}§7/§e${{ANCIENT_RECIPE_STAGES.length}} Dòng Vũ Khí §a(${{Math.round((learnedCount / ANCIENT_RECIPE_STAGES.length) * 100)}}%)`));
    player.tell(Text.of('§5══════════════════════════════════════════════'));
}});
"""
    with open(out_file, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"✅ [2/4] Đã tạo file gacha Cổ Thư: {out_file} (35 Dòng)")


# 3. SINH CÁC FILE CÔNG THỨC CHO TỪNG MOD
def generate_recipe_files():
    # A. CDMOVESET (Enhanced Greatsword, Enhanced Longsword, Enhanced Spear, Enhanced Tachi)
    # Longsword, Spear, Tachi đổi phôi sang Sắt Nén!
    cd_file = os.path.join(SERVER_SCRIPTS_DIR, 'cdmoveset', 'recipes', 'add_enhanced_weapons_rank6_10.js')
    os.makedirs(os.path.dirname(cd_file), exist_ok=True)
    cd_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('cdmoveset')) return;

    // Xóa công thức gốc để tránh trùng lặp
    const cdOutputs = [
        'cdmoveset:s_wooden_greatsword', 'cdmoveset:s_stone_greatsword', 'cdmoveset:s_iron_greatsword', 'cdmoveset:s_golden_greatsword', 'cdmoveset:s_diamond_greatsword', 'cdmoveset:s_netherite_greatsword',
        'cdmoveset:s_wooden_longsword', 'cdmoveset:s_stone_longsword', 'cdmoveset:s_iron_longsword', 'cdmoveset:s_golden_longsword', 'cdmoveset:s_diamond_longsword', 'cdmoveset:s_netherite_longsword',
        'cdmoveset:s_wooden_spear', 'cdmoveset:s_stone_spear', 'cdmoveset:s_iron_spear', 'cdmoveset:s_golden_spear', 'cdmoveset:s_diamond_spear', 'cdmoveset:s_netherite_spear',
        'cdmoveset:s_wooden_tachi', 'cdmoveset:s_stone_tachi', 'cdmoveset:s_iron_tachi', 'cdmoveset:s_golden_tachi', 'cdmoveset:s_diamond_tachi', 'cdmoveset:s_netherite_tachi'
    ];
    cdOutputs.forEach(out => event.remove({ output: out }));

    // 1. ENHANCED GREATSWORD (stage_craft_cdmoveset_enhanced_greatsword)
    event.shaped('cdmoveset:s_wooden_greatsword', [' WW', 'WWW', 'SW '], { W: '#minecraft:planks', S: 'minecraft:cobblestone' }).id('kubejs:craft_cdmoveset_s_wooden_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_stone_greatsword', [' WW', 'SWW', 'SS '], { W: 'minecraft:cobblestone', S: '#minecraft:planks' }).id('kubejs:craft_cdmoveset_s_stone_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_iron_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:iron_ingot', S: 'minecraft:iron_block' }).id('kubejs:craft_cdmoveset_s_iron_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_golden_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:gold_ingot', S: 'minecraft:iron_block' }).id('kubejs:craft_cdmoveset_s_golden_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_diamond_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:diamond', S: 'minecraft:iron_block' }).id('kubejs:craft_cdmoveset_s_diamond_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shapeless('cdmoveset:s_netherite_greatsword', ['cdmoveset:s_diamond_greatsword', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');

    // 2. ENHANCED LONGSWORD (stage_craft_cdmoveset_enhanced_longsword) - Đổi sang Sắt Nén
    event.shaped('cdmoveset:s_wooden_longsword', ['  B', 'BB ', 'CB '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_wooden_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_stone_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_stone_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_iron_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_iron_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_golden_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_golden_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_diamond_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_diamond_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shapeless('cdmoveset:s_netherite_longsword', ['cdmoveset:s_diamond_longsword', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');

    // 3. ENHANCED SPEAR (stage_craft_cdmoveset_enhanced_spear) - Đổi sang Sắt Nén
    event.shaped('cdmoveset:s_wooden_spear', [' DC', ' BD', 'B  '], { D: '#minecraft:planks', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_wooden_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_stone_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:cobblestone', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_stone_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_iron_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:iron_ingot', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_iron_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_golden_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:gold_ingot', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_golden_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_diamond_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:diamond', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_diamond_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shapeless('cdmoveset:s_netherite_spear', ['cdmoveset:s_diamond_spear', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_spear').stage('stage_craft_cdmoveset_enhanced_spear');

    // 4. ENHANCED TACHI (stage_craft_cdmoveset_enhanced_tachi) - Đổi sang Sắt Nén
    event.shaped('cdmoveset:s_wooden_tachi', [' BB', 'BB ', 'C  '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_wooden_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_stone_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_stone_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_iron_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_iron_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_golden_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_golden_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_diamond_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_diamond_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shapeless('cdmoveset:s_netherite_tachi', ['cdmoveset:s_diamond_tachi', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
});
"""
    with open(cd_file, 'w', encoding='utf-8') as f:
        f.write(cd_content)
    print(f"   ✓ Đã tạo file: {cd_file}")

    # B. EPIC FIGHT (Greatsword, Longsword, Spear, Tachi) - Longsword, Spear, Tachi đổi phôi sang Sắt Nén
    ef_file = os.path.join(SERVER_SCRIPTS_DIR, 'epicfight', 'recipes', 'add_epicfight_rank6_10.js')
    os.makedirs(os.path.dirname(ef_file), exist_ok=True)
    ef_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    const efOutputs = [
        'epicfight:wooden_greatsword', 'epicfight:stone_greatsword', 'epicfight:iron_greatsword', 'epicfight:golden_greatsword', 'epicfight:diamond_greatsword', 'epicfight:netherite_greatsword',
        'epicfight:wooden_longsword', 'epicfight:stone_longsword', 'epicfight:iron_longsword', 'epicfight:golden_longsword', 'epicfight:diamond_longsword', 'epicfight:netherite_longsword',
        'epicfight:wooden_spear', 'epicfight:stone_spear', 'epicfight:iron_spear', 'epicfight:golden_spear', 'epicfight:diamond_spear', 'epicfight:netherite_spear',
        'epicfight:wooden_tachi', 'epicfight:stone_tachi', 'epicfight:iron_tachi', 'epicfight:golden_tachi', 'epicfight:diamond_tachi', 'epicfight:netherite_tachi'
    ];
    efOutputs.forEach(out => event.remove({ output: out }));

    // 1. GREATSWORD (stage_craft_epicfight_greatsword)
    event.shaped('epicfight:wooden_greatsword', [' SS', 'SSS', 'SS '], { S: '#minecraft:planks' }).id('kubejs:craft_epicfight_wooden_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:stone_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:cobblestone', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_stone_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:iron_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:iron_ingot', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_iron_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:golden_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:gold_ingot', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_golden_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:diamond_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:diamond', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_diamond_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shapeless('epicfight:netherite_greatsword', ['epicfight:diamond_greatsword', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_greatsword').stage('stage_craft_epicfight_greatsword');

    // 2. LONGSWORD (stage_craft_epicfight_longsword) - Đổi kiếm vanilla thành Sắt Nén
    event.shaped('epicfight:wooden_longsword', ['  B', ' B ', 'C  '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_wooden_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:stone_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_stone_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:iron_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_iron_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:golden_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_golden_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:diamond_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_diamond_longsword').stage('stage_craft_epicfight_longsword');
    event.shapeless('epicfight:netherite_longsword', ['epicfight:diamond_longsword', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_longsword').stage('stage_craft_epicfight_longsword');

    // 3. SPEAR (stage_craft_epicfight_spear) - Đổi kiếm vanilla thành Sắt Nén
    event.shaped('epicfight:wooden_spear', ['  B', ' S ', 'S  '], { B: '#minecraft:planks', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_wooden_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:stone_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:cobblestone', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_stone_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:iron_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:iron_ingot', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_iron_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:golden_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:gold_ingot', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_golden_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:diamond_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:diamond', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_diamond_spear').stage('stage_craft_epicfight_spear');
    event.shapeless('epicfight:netherite_spear', ['epicfight:diamond_spear', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_spear').stage('stage_craft_epicfight_spear');

    // 4. TACHI (stage_craft_epicfight_tachi) - Đổi kiếm vanilla thành Sắt Nén
    event.shaped('epicfight:wooden_tachi', [' B ', ' B ', 'C  '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_wooden_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:stone_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_stone_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:iron_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_iron_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:golden_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_golden_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:diamond_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_diamond_tachi').stage('stage_craft_epicfight_tachi');
    event.shapeless('epicfight:netherite_tachi', ['epicfight:diamond_tachi', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_tachi').stage('stage_craft_epicfight_tachi');
});
"""
    with open(ef_file, 'w', encoding='utf-8') as f:
        f.write(ef_content)
    print(f"   ✓ Đã tạo file: {ef_file}")

    # C. EFN (Feral Claw)
    efn_file = os.path.join(SERVER_SCRIPTS_DIR, 'efn', 'recipes', 'add_feral_claw.js')
    os.makedirs(os.path.dirname(efn_file), exist_ok=True)
    efn_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('efn')) return;

    event.remove({ output: 'efn:nf_claw' });

    // Feral Claw (Rank 10): 1 Sắt Nén + 3 Kim Cương + 2 Vàng
    event.shaped('efn:nf_claw', [
        'DDD',
        ' G ',
        ' C '
    ], {
        D: 'minecraft:diamond',
        G: 'minecraft:gold_ingot',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_efn_nf_claw').stage('stage_craft_efn_feral_claw');
});
"""
    with open(efn_file, 'w', encoding='utf-8') as f:
        f.write(efn_content)
    print(f"   ✓ Đã tạo file: {efn_file}")

    # D. EPICFIGHTX (Eternal Night Scythe)
    efx_file = os.path.join(SERVER_SCRIPTS_DIR, 'epicfightx', 'recipes', 'add_eternal_night_scythe.js')
    os.makedirs(os.path.dirname(efx_file), exist_ok=True)
    efx_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfightx')) return;

    event.remove({ output: 'epicfightx:eternal_night_scythe' });

    // Eternal Night Scythe (Rank 6): 2 Gậy + 2 Kim Cương + 1 Sắt
    event.shaped('epicfightx:eternal_night_scythe', [
        'DDI',
        ' S ',
        ' S '
    ], {
        D: 'minecraft:diamond',
        I: 'minecraft:iron_ingot',
        S: 'minecraft:stick'
    }).id('kubejs:craft_epicfightx_eternal_night_scythe').stage('stage_craft_epicfightx_eternal_night_scythe');
});
"""
    with open(efx_file, 'w', encoding='utf-8') as f:
        f.write(efx_content)
    print(f"   ✓ Đã tạo file: {efx_file}")

    # E. EPIC MOBS (Frost Edge, Bronzebasher, Emerald Machete)
    em_file = os.path.join(SERVER_SCRIPTS_DIR, 'epic_mobs', 'recipes', 'add_epic_mobs_rank6_10.js')
    os.makedirs(os.path.dirname(em_file), exist_ok=True)
    em_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epic_mobs')) return;

    event.remove({ output: 'epic_mobs:frost_edge' });
    event.remove({ output: 'epic_mobs:bronzebasher' });
    event.remove({ output: 'epic_mobs:emerald_machete' });

    // 1. Frost Edge (Rank 8): 1 Sắt Nén + 2 Sắt
    event.shaped('epic_mobs:frost_edge', [
        ' I ',
        ' C ',
        ' I '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_epic_mobs_frost_edge').stage('stage_craft_epic_mobs_frost_edge');

    // 2. Bronzebasher (Rank 8): 3 Sắt Nén + 2 Sắt
    event.shaped('epic_mobs:bronzebasher', [
        'CCC',
        ' I ',
        ' I '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_epic_mobs_bronzebasher').stage('stage_craft_epic_mobs_bronzebasher');

    // 3. Emerald Machete (Rank 8): 2 Kim Cương + 2 Sắt + 2 Vàng + 1 Que
    event.shaped('epic_mobs:emerald_machete', [
        ' DI',
        ' DG',
        ' S '
    ], {
        D: 'minecraft:diamond',
        I: 'minecraft:iron_ingot',
        G: 'minecraft:gold_ingot',
        S: 'minecraft:stick'
    }).id('kubejs:craft_epic_mobs_emerald_machete').stage('stage_craft_epic_mobs_emerald_machete');
});
"""
    with open(em_file, 'w', encoding='utf-8') as f:
        f.write(em_content)
    print(f"   ✓ Đã tạo file: {em_file}")

    # F. WOM (Clawed Gauntlet, Greataxe, Hollow Longsword, Nova, Orbit, Staff)
    wom_file = os.path.join(SERVER_SCRIPTS_DIR, 'wom', 'recipes', 'add_wom_rank6_10.js')
    os.makedirs(os.path.dirname(wom_file), exist_ok=True)
    wom_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('wom')) return;

    const womOutputs = [
        'wom:jabberwocky',
        'wom:iron_greataxe', 'wom:golden_greataxe', 'wom:diamond_greataxe', 'wom:netherite_greataxe',
        'wom:hollow_longsword',
        'wom:nova',
        'wom:orbit',
        'wom:wooden_staff', 'wom:stone_staff', 'wom:iron_staff', 'wom:golden_staff', 'wom:diamond_staff', 'wom:netherite_staff'
    ];
    womOutputs.forEach(out => event.remove({ output: out }));

    // 1. Clawed Gauntlet (Rank 10): 4 Sắt Nén + 2 Vàng
    event.shaped('wom:jabberwocky', [
        'C C',
        ' C ',
        ' G '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_jabberwocky').stage('stage_craft_wom_clawed_gauntlet');

    // 2. Greataxe (Rank 8 - Giữ nguyên công thức Rìu theo yêu cầu)
    event.shaped('wom:iron_greataxe', [' BB', 'SAB', 'S  '], { B: 'minecraft:iron_ingot', S: 'minecraft:stick', A: 'minecraft:iron_axe' }).id('kubejs:craft_wom_iron_greataxe').stage('stage_craft_wom_greataxe');
    event.shaped('wom:golden_greataxe', [' BB', 'SAB', 'S  '], { B: 'minecraft:gold_ingot', S: 'minecraft:stick', A: 'minecraft:golden_axe' }).id('kubejs:craft_wom_golden_greataxe').stage('stage_craft_wom_greataxe');
    event.shaped('wom:diamond_greataxe', [' BB', 'SAB', 'S  '], { B: 'minecraft:diamond', S: 'minecraft:stick', A: 'minecraft:diamond_axe' }).id('kubejs:craft_wom_diamond_greataxe').stage('stage_craft_wom_greataxe');
    event.shapeless('wom:netherite_greataxe', ['wom:diamond_greataxe', 'minecraft:netherite_ingot']).id('kubejs:craft_wom_netherite_greataxe').stage('stage_craft_wom_greataxe');

    // 3. Hollow Longsword (Rank 8): 2 Sắt + 1 Vàng
    event.shaped('wom:hollow_longsword', [
        ' I ',
        ' I ',
        ' G '
    ], {
        I: 'minecraft:iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_hollow_longsword').stage('stage_craft_wom_hollow_longsword');

    // 4. Nova (Rank 10): 2 Sắt Nén + 3 Vàng
    event.shaped('wom:nova', [
        ' G ',
        'CGC',
        ' G '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_nova').stage('stage_craft_wom_nova');

    // 5. Orbit (Rank 8): 2 Sắt Nén + 1 Vàng
    event.shaped('wom:orbit', [
        ' C ',
        ' G ',
        ' C '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_orbit').stage('stage_craft_wom_orbit');

    // 6. Staff (Rank 8 - 6 bậc)
    event.shaped('wom:wooden_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:leather', S: 'minecraft:stick' }).id('kubejs:craft_wom_wooden_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:stone_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:cobblestone' }).id('kubejs:craft_wom_stone_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:iron_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:iron_ingot' }).id('kubejs:craft_wom_iron_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:golden_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:gold_ingot' }).id('kubejs:craft_wom_golden_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:diamond_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:diamond' }).id('kubejs:craft_wom_diamond_staff').stage('stage_craft_wom_staff');
    event.shapeless('wom:netherite_staff', ['wom:diamond_staff', 'minecraft:netherite_ingot']).id('kubejs:craft_wom_netherite_staff').stage('stage_craft_wom_staff');
});
"""
    with open(wom_file, 'w', encoding='utf-8') as f:
        f.write(wom_content)
    print(f"   ✓ Đã tạo file: {wom_file}")

    # G. SIMPLYSWORDS (16 dòng: Chakram, Claymore, Cutlass, Dormant Relic, Glaive, Greataxe, Greathammer, Halberd, Katana, Longsword, Rapier, Scythe, Spear, Sword on a Stick, Twinblade, Warglaive)
    ss_file = os.path.join(SERVER_SCRIPTS_DIR, 'simplyswords', 'recipes', 'add_simplyswords_rank6_10.js')
    os.makedirs(os.path.dirname(ss_file), exist_ok=True)
    ss_content = """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('simplyswords')) return;

    // Helper hàm thêm bộ 4 bậc vũ khí chuẩn của Simply Swords
    function add4TierFamily(familyName, stageName, shapePattern, hasNugget) {
        const tiers = [
            { name: 'iron', mat: 'minecraft:iron_ingot', nug: 'minecraft:iron_nugget' },
            { name: 'gold', mat: 'minecraft:gold_ingot', nug: 'minecraft:gold_nugget' },
            { name: 'diamond', mat: 'minecraft:diamond', nug: 'minecraft:iron_nugget' }
        ];

        // Xóa công thức gốc
        ['iron', 'gold', 'diamond', 'netherite'].forEach(t => {
            event.remove({ output: `simplyswords:${t}_${familyName}` });
        });

        tiers.forEach(t => {
            let keys = { '#': 'minecraft:stick', 'X': t.mat };
            if (hasNugget) keys['Y'] = t.nug;
            event.shaped(`simplyswords:${t}_${familyName}`, shapePattern, keys)
                .id(`kubejs:craft_simplyswords_${t}_${familyName}`)
                .stage(stageName);
        });

        // Netherite smithing/craft
        event.shapeless(`simplyswords:netherite_${familyName}`, [
            `simplyswords:diamond_${familyName}`,
            'minecraft:netherite_ingot'
        ]).id(`kubejs:craft_simplyswords_netherite_${familyName}`).stage(stageName);
    }

    // 1. Chakram (Rank 7)
    add4TierFamily('chakram', 'stage_craft_simplyswords_chakram', ['YXY', 'X X', 'Y#Y'], true);

    // 2. Claymore (Rank 8)
    add4TierFamily('claymore', 'stage_craft_simplyswords_claymore', [' YX', 'YXY', '#Y '], true);

    // 3. Cutlass (Rank 8)
    add4TierFamily('cutlass', 'stage_craft_simplyswords_cutlass', [' Y ', 'XX ', '#  '], true);

    // 4. Glaive (Rank 8)
    add4TierFamily('glaive', 'stage_craft_simplyswords_glaive', ['  X', ' #X', '#  '], false);

    // 5. Greataxe (Rank 6)
    add4TierFamily('greataxe', 'stage_craft_simplyswords_greataxe', ['XXX', 'Y#Y', ' # '], true);

    // 6. Greathammer (Rank 8)
    add4TierFamily('greathammer', 'stage_craft_simplyswords_greathammer', ['XXX', 'YYY', ' # '], true);

    // 7. Halberd (Rank 6)
    add4TierFamily('halberd', 'stage_craft_simplyswords_halberd', [' XY', 'X#X', '#  '], true);

    // 8. Katana (Rank 8)
    add4TierFamily('katana', 'stage_craft_simplyswords_katana', ['  X', ' #X', '#  '], false);

    // 9. Longsword (Rank 8)
    add4TierFamily('longsword', 'stage_craft_simplyswords_longsword', ['#  ', ' X ', '  X'], false);

    // 10. Rapier (Rank 7)
    add4TierFamily('rapier', 'stage_craft_simplyswords_rapier', ['  X', ' X ', '#  '], false);

    // 11. Scythe (Rank 8)
    add4TierFamily('scythe', 'stage_craft_simplyswords_scythe', ['XX#', 'X# ', '#  '], false);

    // 12. Spear (Rank 7)
    add4TierFamily('spear', 'stage_craft_simplyswords_spear', ['  X', ' # ', '#  '], false);

    // 13. Twinblade (Rank 9)
    add4TierFamily('twinblade', 'stage_craft_simplyswords_twinblade', ['  X', ' # ', 'X  '], false);

    // 14. Warglaive (Rank 8)
    add4TierFamily('warglaive', 'stage_craft_simplyswords_warglaive', [' Y ', 'X#X', '   '], true);

    // 15. Sword on a Stick (Rank 7): 1 Sắt Nén + 1 Dây Chỉ + 1 Que
    event.remove({ output: 'simplyswords:sword_on_a_stick' });
    event.shaped('simplyswords:sword_on_a_stick', [
        ' C ',
        ' L ',
        ' S '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        L: 'minecraft:string',
        S: 'minecraft:stick'
    }).id('kubejs:craft_simplyswords_sword_on_a_stick').stage('stage_craft_simplyswords_sword_on_a_stick');

    // 16. Dormant Relic (Rank 8): 2 Sắt Nén + 4 Vàng
    const relics = [
        'simplyswords:dormant_relic',
        'simplyswords:righteous_relic',
        'simplyswords:tainted_relic',
        'simplyswords:sunfire',
        'simplyswords:harbinger'
    ];
    relics.forEach(r => event.remove({ output: r }));

    event.shaped('simplyswords:dormant_relic', [
        ' G ',
        'GCG',
        ' C '
    ], {
        G: 'minecraft:gold_ingot',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_simplyswords_dormant_relic').stage('stage_craft_simplyswords_dormant_relic');
});
"""
    with open(ss_file, 'w', encoding='utf-8') as f:
        f.write(ss_content)
    print(f"   ✓ Đã tạo file: {ss_file}")
    print(f"✅ [3/4] Đã tạo xong tất cả các file công thức Rank 6 - 10!")


# 4. TẠO MASTER LOCK FILE CHO RANK 6 - 10 (lock_rank6_10_stages.js)
def generate_master_lock_rank6_10():
    out_file = os.path.join(SERVER_SCRIPTS_DIR, 'kubejs', 'recipes', 'lock_rank6_10_stages.js')
    os.makedirs(os.path.dirname(out_file), exist_ok=True)

    # Đọc danh sách ID công thức được sinh ra
    with open(r'c:\Users\8hung\AppData\Roaming\PrismLauncher\instances\newGame\minecraft\nhap\rank6_10_recipes.json', 'r', encoding='utf-8') as f:
        rank_data = json.load(f)

    # Mapping Stage -> Recipe IDs
    stage_map = {}
    for stage_info in ANCIENT_RECIPE_STAGES:
        stage_map[stage_info['id']] = []

    # Map các recipe id KubeJS
    for fam in rank_data:
        m_name = fam['mod']
        f_name = fam['family_name'].lower().replace(' ', '_').replace('-', '_')
        stage_id = f"stage_craft_{m_name}_{f_name}"
        if stage_id in stage_map:
            for m in fam['members']:
                raw_id = m['item_id']
                clean_id = raw_id.replace(':', '_')
                stage_map[stage_id].append(f"kubejs:craft_{clean_id}")

    lines = [
        "// server_scripts/kubejs/recipes/lock_rank6_10_stages.js",
        f"// Tự động tạo bởi gen_rank6_10_system.py lúc: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        "// Đồng bộ hóa toàn bộ 35 Dòng Vũ Khí Cổ Đại (Rank 6 - 10) vào RecipeStages để JEI mở đúng khi có Stage!",
        "",
        "ServerEvents.recipes(event => {",
        "    try {",
        "        if (!event.recipes || !event.recipes.recipestages) {",
        "            console.log('[RecipeStages] RecipeStages addon chưa sẵn sàng hoặc không tồn tại.');",
        "            return;",
        "        }",
        "",
        "        const STAGE_RECIPES_MAP = ["
    ]

    for stage_info in ANCIENT_RECIPE_STAGES:
        s_id = stage_info['id']
        s_name = stage_info['name']
        s_desc = stage_info['desc']
        rec_list = stage_map.get(s_id, [])
        rec_list_str = ",\n                    ".join([f"'{r}'" for r in rec_list])
        lines.append(f"            // ── {s_name} ({s_desc}) ──")
        lines.append(f"            {{")
        lines.append(f"                stage: '{s_id}',")
        lines.append(f"                recipes: [")
        if rec_list_str:
            lines.append(f"                    {rec_list_str}")
        lines.append(f"                ]")
        lines.append(f"            }},")

    lines.extend([
        "        ];",
        "",
        "        let totalLocked = 0;",
        "        STAGE_RECIPES_MAP.forEach(group => {",
        "            group.recipes.forEach(recipeId => {",
        "                try {",
        "                    event.recipes.recipestages.setRecipeStage(group.stage, recipeId);",
        "                    totalLocked++;",
        "                } catch (err) {",
        "                    // Bỏ qua nếu recipeId đó không tồn tại",
        "                }",
        "            });",
        "        });",
        "",
        "        console.log(`[RecipeStages] Đã đồng bộ thành công ${totalLocked} công thức vào 35 Dòng Vũ Khí Cổ Đại (Rank 6 - 10)!`);",
        "    } catch (e) {",
        "        console.log('[RecipeStages] Lỗi khi đồng bộ RecipeStages Rank 6 - 10: ' + e);",
        "    }",
        "});",
        ""
    ])

    with open(out_file, 'w', encoding='utf-8') as f:
        f.write("\n".join(lines))
    print(f"✅ [4/4] Đã tạo file khóa Master Rank 6 - 10: {out_file}")


def main():
    print("=" * 75)
    print("🚀 [GEN_RANK6_10_SYSTEM] BẮT ĐẦU TRIỂN KHAI TOÀN BỘ HỆ THỐNG RANK 6 - 10...")
    print("=" * 75)

    # 1. Xóa loot toàn cầu cho Rank 1 - 10
    generate_loot_removal_all_ranks()

    # 2. Tạo cơ chế gacha Cổ Thư Rèn Đúc (kubejs:ancient_scroll)
    generate_ancient_scroll_gacha()

    # 3. Sinh toàn bộ file công thức KubeJS (áp dụng công thức bạn chốt)
    generate_recipe_files()

    # 4. Sinh file Master lock_rank6_10_stages.js
    generate_master_lock_rank6_10()

    print("=" * 75)
    print("✨ HOÀN TẤT 100%! HỆ THỐNG RANK 6 - 10 ĐÃ SẴN SÀNG CHIẾN GAME!")
    print("=" * 75)


if __name__ == '__main__':
    main()
