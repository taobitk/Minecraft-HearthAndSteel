// server_scripts/minecraft/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: minecraft — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const MINECRAFT_TIER_1_TABLES = [
        'minecraft:chests/spawn_bonus_chest',
        'minecraft:chests/village/village_armorer',
        'minecraft:chests/village/village_butcher',
        'minecraft:chests/village/village_cartographer',
        'minecraft:chests/village/village_desert_house',
        'minecraft:chests/village/village_fisher',
        'minecraft:chests/village/village_fletcher',
        'minecraft:chests/village/village_mason',
        'minecraft:chests/village/village_plains_house',
        'minecraft:chests/village/village_savanna_house',
        'minecraft:chests/village/village_shepherd',
        'minecraft:chests/village/village_snowy_house',
        'minecraft:chests/village/village_taiga_house',
        'minecraft:chests/village/village_tannery',
        'minecraft:chests/village/village_temple',
        'minecraft:chests/village/village_toolsmith',
        'minecraft:chests/village/village_weaponsmith',
    ];

    const MINECRAFT_TIER_2_SIDE_TABLES = [
        'minecraft:archaeology/desert_pyramid',
        'minecraft:archaeology/desert_well',
        'minecraft:archaeology/ocean_ruin_cold',
        'minecraft:archaeology/ocean_ruin_warm',
        'minecraft:archaeology/trail_ruins_common',
        'minecraft:chests/abandoned_mineshaft',
        'minecraft:chests/desert_pyramid',
        'minecraft:chests/igloo_chest',
        'minecraft:chests/jungle_temple',
        'minecraft:chests/jungle_temple_dispenser',
        'minecraft:chests/shipwreck_map',
        'minecraft:chests/shipwreck_supply',
        'minecraft:chests/simple_dungeon',
        'minecraft:chests/underwater_ruin_big',
        'minecraft:chests/underwater_ruin_small',
    ];

    const MINECRAFT_TIER_2_TREASURE_TABLES = [
        'minecraft:chests/pillager_outpost',
        'minecraft:chests/shipwreck_treasure',
    ];

    const MINECRAFT_TIER_3_SIDE_TABLES = [
        'minecraft:archaeology/trail_ruins_rare',
    ];

    const MINECRAFT_TIER_3_TREASURE_TABLES = [
        'minecraft:chests/buried_treasure',
        'minecraft:chests/nether_bridge',
        'minecraft:chests/ruined_portal',
        'minecraft:chests/woodland_mansion',
    ];

    const MINECRAFT_TIER_4_SIDE_TABLES = [
        'minecraft:chests/bastion_bridge',
        'minecraft:chests/bastion_hoglin_stable',
        'minecraft:chests/bastion_other',
        'minecraft:chests/stronghold_corridor',
        'minecraft:chests/stronghold_crossing',
    ];

    const MINECRAFT_TIER_4_TREASURE_TABLES = [
        'minecraft:chests/bastion_treasure',
        'minecraft:chests/stronghold_library',
    ];

    const MINECRAFT_TIER_5_TREASURE_TABLES = [
        'minecraft:chests/ancient_city',
        'minecraft:chests/ancient_city_ice_box',
        'minecraft:chests/end_city_treasure',
    ];

    LootJS.modifiers(event => {
        if (MINECRAFT_TIER_1_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_1_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 1, false);
        });

        if (MINECRAFT_TIER_2_SIDE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_2_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, false);
        });

        if (MINECRAFT_TIER_2_TREASURE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_2_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, true);
        });

        if (MINECRAFT_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (MINECRAFT_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });

        if (MINECRAFT_TIER_4_SIDE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_4_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, false);
        });

        if (MINECRAFT_TIER_4_TREASURE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_4_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, true);
        });

        if (MINECRAFT_TIER_5_TREASURE_TABLES.length > 0) event.addLootTableModifier(MINECRAFT_TIER_5_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 5, true);
        });
    });

})();
