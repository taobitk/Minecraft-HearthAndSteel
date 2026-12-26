// server_scripts/illagerinvasion/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: illagerinvasion — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const ILLAGERINVASION_TIER_3_SIDE_TABLES = [
        'illagerinvasion:chests/labyrinth',
    ];

    const ILLAGERINVASION_TIER_3_TREASURE_TABLES = [
        'illagerinvasion:chests/labyrinth_map',
        'illagerinvasion:chests/sorcerer_hut',
    ];

    const ILLAGERINVASION_TIER_4_SIDE_TABLES = [
        'illagerinvasion:chests/illager_fort_ground',
        'illagerinvasion:chests/illusioner_tower_entrance',
    ];

    const ILLAGERINVASION_TIER_4_TREASURE_TABLES = [
        'illagerinvasion:chests/illager_fort_tower',
        'illagerinvasion:chests/illusioner_tower_stairs',
    ];

    LootJS.modifiers(event => {
        if (ILLAGERINVASION_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(ILLAGERINVASION_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (ILLAGERINVASION_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(ILLAGERINVASION_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });

        if (ILLAGERINVASION_TIER_4_SIDE_TABLES.length > 0) event.addLootTableModifier(ILLAGERINVASION_TIER_4_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, false);
        });

        if (ILLAGERINVASION_TIER_4_TREASURE_TABLES.length > 0) event.addLootTableModifier(ILLAGERINVASION_TIER_4_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, true);
        });
    });

})();
