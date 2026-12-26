#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
gen_weapon_stage_sync.py
-------------------------
CLI / Automation script đồng bộ hóa RecipeStages cho toàn bộ 12 Dòng Vũ Khí Sơ Cấp (Rank 1 - 5).
Học tập 100% cơ chế chuẩn từ instance 'taobitk':
  1. Trong từng file thêm công thức, gọi event.remove({ output: item }) TRƯỚC để xóa sạch công thức gốc mặc định của mod (tránh bị trùng công thức và tránh lọt công thức không khóa stage).
  2. Thêm công thức chế tạo KubeJS có gắn .stage(stageName) và ID kubejs:craft_...
  3. Khóa và đồng bộ hiển thị chuẩn đét trên JEI/REI thông qua event.recipes.recipestages.setRecipeStage(stage, recipeId) trong lock_rank1_5_stages.js.
  4. Giữ remove_rank1_5_recipes.js sạch sẽ, không dùng event.remove diện rộng gây xung đột.
"""

import os
import sys
from datetime import datetime

# Thiết lập UTF-8 console Windows
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
SERVER_SCRIPTS_DIR = os.path.join(KUBEJS_DIR, 'server_scripts')

# 1. DANH SÁCH VŨ KHÍ KHỞI ĐẦU MẶC ĐỊNH (STARTER - KHÔNG KHÓA STAGE, MỞ TỰ DO)
STARTER_WEAPONS = [
    {
        "name": "Bokken",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'epicfight', 'recipes', 'add_bokken.js'),
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa công thức gốc (nếu có) để tránh trùng lặp
    event.remove({ output: 'epicfight:bokken' });

    // Bokken (Rank 1 - Mặc định mở đầu game): 2 Gỗ sồi + 1 Que
    event.shaped('epicfight:bokken', [
        '  W',
        ' W ',
        'S  '
    ], {
        W: '#minecraft:planks',
        S: 'minecraft:stick'
    })
    .id('kubejs:craft_epicfight_bokken');
});
"""
    },
    {
        "name": "Glove",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'epicfight', 'recipes', 'add_glove.js'),
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa công thức gốc (nếu có) để tránh trùng lặp
    event.remove({ output: 'epicfight:glove' });

    // Glove (Rank 2 - Mặc định mở đầu game): 4 Da thuộc + 1 Dây chỉ
    event.shaped('epicfight:glove', [
        ' L ',
        'LSL',
        ' L '
    ], {
        L: 'minecraft:leather',
        S: 'minecraft:string'
    })
    .id('kubejs:craft_epicfight_glove');
});
"""
    }
]

# 2. 10 DÒNG VŨ KHÍ SƠ CẤP GẮN BÍ KÍP (RANK 1 - 5 CẦN MỞ KHÓA STAGE)
WEAPON_CONFIG = [
    {
        "id": "stage_craft_epicfight_dagger",
        "name": "Daggers",
        "desc": "Toàn bộ Dao Găm (Wood -> Netherite)",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'epicfight', 'recipes', 'add_dagger_recipes.js'),
        "outputs": [
            "epicfight:wooden_dagger",
            "epicfight:stone_dagger",
            "epicfight:iron_dagger",
            "epicfight:golden_dagger",
            "epicfight:diamond_dagger",
            "epicfight:netherite_dagger"
        ],
        "recipes": [
            "kubejs:craft_epicfight_wooden_dagger",
            "kubejs:craft_epicfight_stone_dagger",
            "kubejs:craft_epicfight_iron_dagger",
            "kubejs:craft_epicfight_golden_dagger",
            "kubejs:craft_epicfight_diamond_dagger",
            "kubejs:craft_epicfight_netherite_dagger"
        ],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa toàn bộ công thức gốc của dao găm (tránh công thức chéo không khóa stage)
    const daggerOutputs = [
        'epicfight:wooden_dagger',
        'epicfight:stone_dagger',
        'epicfight:iron_dagger',
        'epicfight:golden_dagger',
        'epicfight:diamond_dagger',
        'epicfight:netherite_dagger'
    ];
    daggerOutputs.forEach(out => event.remove({ output: out }));

    // Gỗ
    event.shaped('epicfight:wooden_dagger', ['M', 'S'], {
        M: '#minecraft:planks', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_wooden_dagger').stage('stage_craft_epicfight_dagger');

    // Đá
    event.shaped('epicfight:stone_dagger', ['M', 'S'], {
        M: 'minecraft:cobblestone', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_stone_dagger').stage('stage_craft_epicfight_dagger');

    // Sắt
    event.shaped('epicfight:iron_dagger', ['M', 'S'], {
        M: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_iron_dagger').stage('stage_craft_epicfight_dagger');

    // Vàng
    event.shaped('epicfight:golden_dagger', ['M', 'S'], {
        M: 'minecraft:gold_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_golden_dagger').stage('stage_craft_epicfight_dagger');

    // Kim Cương
    event.shaped('epicfight:diamond_dagger', ['M', 'S'], {
        M: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_diamond_dagger').stage('stage_craft_epicfight_dagger');

    // Netherite: Dagger Kim Cương + 1 Netherite Ingot
    event.shapeless('epicfight:netherite_dagger', [
        'epicfight:diamond_dagger',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_epicfight_netherite_dagger').stage('stage_craft_epicfight_dagger');
});
"""
    },
    {
        "id": "stage_craft_epicfight_uchigatana",
        "name": "Uchigatana",
        "desc": "Kiếm Nhật Uchigatana",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'epicfight', 'recipes', 'add_uchigatana.js'),
        "outputs": ["epicfight:uchigatana"],
        "recipes": ["kubejs:craft_epicfight_uchigatana"],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa công thức gốc để thay thế hoàn toàn bằng công thức chuẩn có gắn Stage
    event.remove({ output: 'epicfight:uchigatana' });

    event.shaped('epicfight:uchigatana', [
        'GDG',
        'GDG',
        'GLG'
    ], {
        G: 'minecraft:gold_ingot',
        D: 'minecraft:diamond',
        L: 'minecraft:lava_bucket'
    })
    .id('kubejs:craft_epicfight_uchigatana')
    .stage('stage_craft_epicfight_uchigatana');
});
"""
    },
    {
        "id": "stage_craft_cdmoveset_crimson_fang",
        "name": "Crimson Fang",
        "desc": "Đại Đao Huyết Nha",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'cdmoveset', 'recipes', 'add_crimson_fang.js'),
        "outputs": ["cdmoveset:great_tachi"],
        "recipes": ["kubejs:craft_cdmoveset_great_tachi"],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('cdmoveset')) return;

    // Xóa công thức gốc của cdmoveset:great_tachi
    event.remove({ output: 'cdmoveset:great_tachi' });

    // Crimson Fang (Rank 5): 2 Vàng + 3 Sắt + 1 Que
    event.shaped('cdmoveset:great_tachi', [
        ' IG',
        ' IG',
        'SI '
    ], {
        G: 'minecraft:gold_ingot',
        I: 'minecraft:iron_ingot',
        S: 'minecraft:stick'
    })
    .id('kubejs:craft_cdmoveset_great_tachi')
    .stage('stage_craft_cdmoveset_crimson_fang');
});
"""
    },
    {
        "id": "stage_craft_cdmoveset_enhanced_sword",
        "name": "Enhanced Swords",
        "desc": "Toàn bộ Kiếm Cường Hóa (Wood -> Netherite)",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'cdmoveset', 'recipes', 'add_enhanced_sword_recipes.js'),
        "outputs": [
            "cdmoveset:s_wooden_sword",
            "cdmoveset:s_stone_sword",
            "cdmoveset:s_iron_sword",
            "cdmoveset:s_golden_sword",
            "cdmoveset:s_diamond_sword",
            "cdmoveset:s_netherite_sword"
        ],
        "recipes": [
            "kubejs:craft_cdmoveset_s_wooden_sword",
            "kubejs:craft_cdmoveset_s_stone_sword",
            "kubejs:craft_cdmoveset_s_iron_sword",
            "kubejs:craft_cdmoveset_s_golden_sword",
            "kubejs:craft_cdmoveset_s_diamond_sword",
            "kubejs:craft_cdmoveset_s_netherite_sword"
        ],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('cdmoveset')) return;

    // Xóa toàn bộ công thức gốc kiếm cường hóa CDMoveset
    const enhancedOutputs = [
        'cdmoveset:s_wooden_sword',
        'cdmoveset:s_stone_sword',
        'cdmoveset:s_iron_sword',
        'cdmoveset:s_golden_sword',
        'cdmoveset:s_diamond_sword',
        'cdmoveset:s_netherite_sword'
    ];
    enhancedOutputs.forEach(out => event.remove({ output: out }));

    // Kiếm Gỗ Cường Hóa
    event.shaped('cdmoveset:s_wooden_sword', ['W', 'W', 'I'], {
        W: '#minecraft:planks', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_wooden_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Đá Cường Hóa
    event.shaped('cdmoveset:s_stone_sword', ['C', 'C', 'I'], {
        C: 'minecraft:cobblestone', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_stone_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Sắt Cường Hóa
    event.shaped('cdmoveset:s_iron_sword', ['F', 'F', 'I'], {
        F: 'minecraft:iron_ingot', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_iron_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Vàng Cường Hóa
    event.shaped('cdmoveset:s_golden_sword', ['G', 'G', 'I'], {
        G: 'minecraft:gold_ingot', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_golden_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Kim Cương Cường Hóa
    event.shaped('cdmoveset:s_diamond_sword', ['D', 'D', 'I'], {
        D: 'minecraft:diamond', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_diamond_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Netherite Cường Hóa: Kiếm Kim Cương Cường Hóa + 1 Netherite Ingot
    event.shapeless('cdmoveset:s_netherite_sword', [
        'cdmoveset:s_diamond_sword',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_cdmoveset_s_netherite_sword').stage('stage_craft_cdmoveset_enhanced_sword');
});
"""
    },
    {
        "id": "stage_craft_minecraft_sword",
        "name": "Swords",
        "desc": "Toàn bộ Kiếm Cơ Bản (Wood -> Netherite)",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'minecraft', 'recipes', 'add_sword_recipes.js'),
        "outputs": [
            "minecraft:wooden_sword",
            "minecraft:stone_sword",
            "minecraft:iron_sword",
            "minecraft:golden_sword",
            "minecraft:diamond_sword",
            "minecraft:netherite_sword"
        ],
        "recipes": [
            "kubejs:craft_minecraft_wooden_sword",
            "kubejs:craft_minecraft_stone_sword",
            "kubejs:craft_minecraft_iron_sword",
            "kubejs:craft_minecraft_golden_sword",
            "kubejs:craft_minecraft_diamond_sword",
            "kubejs:craft_minecraft_netherite_sword"
        ],
        "content": """ServerEvents.recipes(event => {
    // Xóa công thức kiếm gốc của Minecraft để thay thế bằng công thức gắn Stage
    const vanillaSwords = [
        'minecraft:wooden_sword',
        'minecraft:stone_sword',
        'minecraft:iron_sword',
        'minecraft:golden_sword',
        'minecraft:diamond_sword',
        'minecraft:netherite_sword'
    ];
    vanillaSwords.forEach(out => event.remove({ output: out }));

    // Kiếm Gỗ
    event.shaped('minecraft:wooden_sword', ['M', 'M', 'S'], {
        M: '#minecraft:planks', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_wooden_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Đá
    event.shaped('minecraft:stone_sword', ['M', 'M', 'S'], {
        M: 'minecraft:cobblestone', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_stone_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Sắt
    event.shaped('minecraft:iron_sword', ['M', 'M', 'S'], {
        M: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_iron_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Vàng
    event.shaped('minecraft:golden_sword', ['M', 'M', 'S'], {
        M: 'minecraft:gold_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_golden_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Kim Cương
    event.shaped('minecraft:diamond_sword', ['M', 'M', 'S'], {
        M: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_diamond_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Netherite: Kiếm Kim Cương + 1 Netherite Ingot
    event.shapeless('minecraft:netherite_sword', [
        'minecraft:diamond_sword',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_minecraft_netherite_sword').stage('stage_craft_minecraft_sword');
});
"""
    },
    {
        "id": "stage_craft_minecraft_trident",
        "name": "Trident",
        "desc": "Đinh Ba",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'minecraft', 'recipes', 'add_trident.js'),
        "outputs": ["minecraft:trident"],
        "recipes": ["kubejs:craft_minecraft_trident"],
        "content": """ServerEvents.recipes(event => {
    // Xóa công thức gốc (nếu có từ mod khác)
    event.remove({ output: 'minecraft:trident' });

    // Đinh Ba (Rank 4): 2 Kim Cương + 3 Sắt + 1 Que
    event.shaped('minecraft:trident', [
        'DID',
        ' I ',
        ' S '
    ], {
        D: 'minecraft:diamond',
        I: 'minecraft:iron_ingot',
        S: 'minecraft:stick'
    })
    .id('kubejs:craft_minecraft_trident')
    .stage('stage_craft_minecraft_trident');
});
"""
    },
    {
        "id": "stage_craft_simplyswords_sai",
        "name": "Sai",
        "desc": "Đoản Kiếm Sai (Iron, Diamond, Netherite)",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'simplyswords', 'recipes', 'add_sai_recipes.js'),
        "outputs": [
            "simplyswords:iron_sai",
            "simplyswords:diamond_sai",
            "simplyswords:netherite_sai"
        ],
        "recipes": [
            "kubejs:craft_simplyswords_iron_sai",
            "kubejs:craft_simplyswords_diamond_sai",
            "kubejs:craft_simplyswords_netherite_sai"
        ],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('simplyswords')) return;

    // Xóa toàn bộ công thức gốc của dòng Sai
    const saiOutputs = [
        'simplyswords:iron_sai',
        'simplyswords:diamond_sai',
        'simplyswords:netherite_sai'
    ];
    saiOutputs.forEach(out => event.remove({ output: out }));

    // Sai Sắt: 2 Sắt + 1 Que
    event.shaped('simplyswords:iron_sai', [' I ', ' I ', ' S '], {
        I: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_simplyswords_iron_sai').stage('stage_craft_simplyswords_sai');

    // Sai Kim Cương: 2 Kim Cương + 1 Que
    event.shaped('simplyswords:diamond_sai', [' D ', ' D ', ' S '], {
        D: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_simplyswords_diamond_sai').stage('stage_craft_simplyswords_sai');

    // Sai Netherite: 1 Sai Kim Cương + 1 Netherite Ingot
    event.shapeless('simplyswords:netherite_sai', [
        'simplyswords:diamond_sai', 'minecraft:netherite_ingot'
    ]).id('kubejs:craft_simplyswords_netherite_sai').stage('stage_craft_simplyswords_sai');
});
"""
    },
    {
        "id": "stage_craft_prefab_swift_blade",
        "name": "Swift Blades",
        "desc": "Toàn bộ Liêm Kiếm (Wood -> Netherite)",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'prefab', 'recipes', 'add_swift_blade_recipes.js'),
        "outputs": [
            "prefab:item_swift_blade_wood",
            "prefab:item_swift_blade_stone",
            "prefab:item_swift_blade_copper",
            "prefab:item_swift_blade_iron",
            "prefab:item_swift_blade_gold",
            "prefab:item_swift_blade_diamond",
            "prefab:item_swift_blade_netherite"
        ],
        "recipes": [
            "kubejs:craft_prefab_item_swift_blade_wood",
            "kubejs:craft_prefab_item_swift_blade_stone",
            "kubejs:craft_prefab_item_swift_blade_copper",
            "kubejs:craft_prefab_item_swift_blade_iron",
            "kubejs:craft_prefab_item_swift_blade_gold",
            "kubejs:craft_prefab_item_swift_blade_diamond",
            "kubejs:craft_prefab_item_swift_blade_netherite"
        ],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('prefab')) return;

    // Xóa toàn bộ công thức gốc của prefab swift blades
    const swiftOutputs = [
        'prefab:item_swift_blade_wood',
        'prefab:item_swift_blade_stone',
        'prefab:item_swift_blade_copper',
        'prefab:item_swift_blade_iron',
        'prefab:item_swift_blade_gold',
        'prefab:item_swift_blade_diamond',
        'prefab:item_swift_blade_netherite'
    ];
    swiftOutputs.forEach(out => event.remove({ output: out }));

    event.shaped('prefab:item_swift_blade_wood', ['  M', ' M ', 'S  '], {
        M: '#minecraft:planks', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_wood').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_stone', ['  M', ' M ', 'S  '], {
        M: 'minecraft:cobblestone', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_stone').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_copper', ['  M', ' M ', 'S  '], {
        M: 'minecraft:copper_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_copper').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_iron', ['  M', ' M ', 'S  '], {
        M: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_iron').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_gold', ['  M', ' M ', 'S  '], {
        M: 'minecraft:gold_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_gold').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_diamond', ['  M', ' M ', 'S  '], {
        M: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_diamond').stage('stage_craft_prefab_swift_blade');

    event.shapeless('prefab:item_swift_blade_netherite', [
        'prefab:item_swift_blade_diamond', 'minecraft:netherite_ingot'
    ]).id('kubejs:craft_prefab_item_swift_blade_netherite').stage('stage_craft_prefab_swift_blade');
});
"""
    },
    {
        "id": "stage_craft_epic_mobs_mutant_claw",
        "name": "Mutant Claw",
        "desc": "Móng Vuốt Biến Dị",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'epic_mobs', 'recipes', 'add_mutant_claw.js'),
        "outputs": ["epic_mobs:mutant_claw"],
        "recipes": ["kubejs:craft_epic_mobs_mutant_claw"],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epic_mobs')) return;

    // Xóa công thức gốc (nếu có)
    event.remove({ output: 'epic_mobs:mutant_claw' });

    // Mutant Claw (Rank 5): 3 Xương + 2 Kim Cương + 1 Khối Than
    event.shaped('epic_mobs:mutant_claw', [
        'B B',
        ' D ',
        ' C '
    ], {
        B: 'minecraft:bone',
        D: 'minecraft:diamond',
        C: 'minecraft:coal_block'
    })
    .id('kubejs:craft_epic_mobs_mutant_claw')
    .stage('stage_craft_epic_mobs_mutant_claw');
});
"""
    },
    {
        "id": "stage_craft_epic_mobs_radiant_mace",
        "name": "Radiant Mace",
        "desc": "Chùy Quang Huy",
        "file": os.path.join(SERVER_SCRIPTS_DIR, 'epic_mobs', 'recipes', 'add_radiant_mace.js'),
        "outputs": ["epic_mobs:radiant_mace"],
        "recipes": ["kubejs:craft_epic_mobs_radiant_mace"],
        "content": """ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epic_mobs')) return;

    // Xóa công thức gốc (nếu có)
    event.remove({ output: 'epic_mobs:radiant_mace' });

    // Radiant Mace (Rank 5): 1 Sắt Nén + 2 Que Gậy
    event.shaped('epic_mobs:radiant_mace', [
        ' C ',
        ' S ',
        ' S '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        S: 'minecraft:stick'
    })
    .id('kubejs:craft_epic_mobs_radiant_mace')
    .stage('stage_craft_epic_mobs_radiant_mace');
});
"""
    }
]


def generate_master_lock_file() -> str:
    """Tạo file server_scripts/kubejs/recipes/lock_rank1_5_stages.js chuẩn phong cách taobitk."""
    lines = [
        "// server_scripts/kubejs/recipes/lock_rank1_5_stages.js",
        f"// Tự động tạo bởi gen_weapon_stage_sync.py lúc: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        "// Chuẩn hóa theo phong cách instance 'taobitk': Đồng bộ công thức KubeJS vào RecipeStages",
        "// Giúp JEI/REI tự động ẩn khi chưa học bí kíp, và hiện tab Crafting ngay lập tức khi sở hữu Stage!",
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

    for family in WEAPON_CONFIG:
        stage_id = family['id']
        name = family['name']
        desc = family['desc']
        rec_list_str = ",\n                    ".join([f"'{r}'" for r in family['recipes']])
        lines.append(f"            // ── {name} ({desc}) ──")
        lines.append(f"            {{")
        lines.append(f"                stage: '{stage_id}',")
        lines.append(f"                recipes: [")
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
        "                    // Bỏ qua nếu recipeId đó không tồn tại ở modpack hiện tại",
        "                }",
        "            });",
        "        });",
        "",
        "        console.log(`[RecipeStages] Đã đồng bộ thành công ${totalLocked} công thức vào 10 Dòng Vũ Khí Sơ Cấp!`);",
        "    } catch (e) {",
        "        console.log('[RecipeStages] Lỗi khi đồng bộ RecipeStages: ' + e);",
        "    }",
        "});",
        ""
    ])
    return "\n".join(lines)


def update_individual_recipe_files():
    """Ghi đè các file công thức: 2 vũ khí mặc định (Bokken, Glove) + 10 dòng vũ khí gắn bí kíp."""
    print("📝 Đang cập nhật các file công thức vũ khí...")
    # 1. Cập nhật vũ khí mặc định (Starter - không gắn stage)
    for cfg in STARTER_WEAPONS:
        target_file = cfg['file']
        os.makedirs(os.path.dirname(target_file), exist_ok=True)
        with open(target_file, 'w', encoding='utf-8') as f:
            f.write(cfg['content'])
        print(f"   ✓ [MẶC ĐỊNH] Đã cập nhật file: {os.path.basename(target_file)} ({cfg['name']})")

    # 2. Cập nhật 10 dòng vũ khí gắn Stage
    for cfg in WEAPON_CONFIG:
        target_file = cfg['file']
        os.makedirs(os.path.dirname(target_file), exist_ok=True)
        with open(target_file, 'w', encoding='utf-8') as f:
            f.write(cfg['content'])
        print(f"   ✓ [BÍ KÍP]   Đã cập nhật file: {os.path.basename(target_file)} ({cfg['name']})")


def sanitize_removal_file():
    """Làm sạch file remove_rank1_5_recipes.js."""
    target = os.path.join(SERVER_SCRIPTS_DIR, 'minecraft', 'recipes', 'removals', 'remove_rank1_5_recipes.js')
    content = [
        "// server_scripts/minecraft/recipes/removals/remove_rank1_5_recipes.js",
        f"// Đã được chuẩn hóa bởi gen_weapon_stage_sync.py lúc: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        "// Ghi chú: Theo chuẩn 'taobitk', việc xóa công thức gốc được thực hiện TRỰC TIẾP ở đầu mỗi file công thức,",
        "// trước khi thêm công thức mới. Điều này ngăn chặn việc xóa nhầm công thức KubeJS và triệt tiêu công thức gốc thừa.",
        "",
        "ServerEvents.recipes(event => {",
        "    // Đã dọn dẹp sạch sẽ - Xóa công thức gốc an toàn ở từng file add_* tương ứng.",
        "});",
        ""
    ]
    with open(target, 'w', encoding='utf-8') as f:
        f.write("\n".join(content))
    print(f"🧹 Đã dọn sạch an toàn file: {target}")


def main():
    import argparse
    parser = argparse.ArgumentParser(
        description="CLI Tool Đồng bộ hóa RecipeStages 12 Dòng Vũ Khí Sơ Cấp (Rank 1 - 5)",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument('-l', '--list', action='store_true', help="Liệt kê toàn bộ 10 Dòng Vũ Khí Bí Kíp và 2 Vũ Khí Mặc Định")
    parser.add_argument('--check', action='store_true', help="Kiểm tra trạng thái các file mà không ghi đè (Dry run)")

    args = parser.parse_args()

    if args.list:
        print("=" * 80)
        print("🗡️ VŨ KHÍ MẶC ĐỊNH MỞ NGAY ĐẦU GAME (STARTER - KHÔNG CẦN BÍ KÍP):")
        print("=" * 80)
        for idx, s in enumerate(STARTER_WEAPONS, 1):
            print(f" {idx}. {s['name']:<18} | Mặc định mở tự do | File: {os.path.basename(s['file'])}")
        print("\n" + "=" * 80)
        print("📜 DANH SÁCH 10 DÒNG VŨ KHÍ SƠ CẤP GẮN BÍ KÍP (RANK 1 - 5):")
        print("=" * 80)
        for idx, fam in enumerate(WEAPON_CONFIG, 1):
            print(f"{idx:2d}. {fam['name']:<18} | Stage: {fam['id']:<35} | {fam['desc']}")
        print("=" * 80)
        return

    print("=" * 70)
    print("🚀 [GEN_WEAPON_STAGE_SYNC] BẮT ĐẦU ĐỒNG BỘ RECIPESTAGES & XÓA CÔNG THỨC GỐC...")
    print("=" * 70)

    if args.check:
        print("🔍 [CHECK MODE] Đang kiểm tra tính toàn vẹn của các file công thức...")
        all_ok = True
        for cfg in STARTER_WEAPONS:
            exists = os.path.exists(cfg['file'])
            status = "✅ Tồn tại" if exists else "❌ Thiếu file"
            print(f"   {status}: {os.path.basename(cfg['file'])} ({cfg['name']} - Starter)")
            if not exists:
                all_ok = False
        for cfg in WEAPON_CONFIG:
            exists = os.path.exists(cfg['file'])
            status = "✅ Tồn tại" if exists else "❌ Thiếu file"
            print(f"   {status}: {os.path.basename(cfg['file'])} ({cfg['name']})")
            if not exists:
                all_ok = False
        master_path = os.path.join(SERVER_SCRIPTS_DIR, 'kubejs', 'recipes', 'lock_rank1_5_stages.js')
        print(f"   {'✅ Tồn tại' if os.path.exists(master_path) else '❌ Thiếu file'}: lock_rank1_5_stages.js")
        print("=" * 70)
        print(f"Kết quả kiểm tra: {'100% SẴN SÀNG' if all_ok else 'CẦN SINH LẠI'}")
        return

    # 1. Cập nhật các file công thức (2 starter + 10 staged)
    update_individual_recipe_files()

    # 2. Sinh file lock_rank1_5_stages.js
    out_master_path = os.path.join(SERVER_SCRIPTS_DIR, 'kubejs', 'recipes', 'lock_rank1_5_stages.js')
    os.makedirs(os.path.dirname(out_master_path), exist_ok=True)
    master_js = generate_master_lock_file()
    with open(out_master_path, 'w', encoding='utf-8') as f:
        f.write(master_js)
    print(f"✅ Đã tạo file khóa Master: {out_master_path}")

    # 3. Dọn sạch file remove_rank1_5_recipes.js
    sanitize_removal_file()

    print("=" * 70)
    print("✨ HOÀN TẤT! ĐÃ XÓA SẠCH CÔNG THỨC GỐC & ĐỒNG BỘ RECIPESTAGES 100%!")
    print("=" * 70)


if __name__ == '__main__':
    main()
