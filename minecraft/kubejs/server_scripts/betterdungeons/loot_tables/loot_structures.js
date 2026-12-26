// server_scripts/betterdungeons/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betterdungeons — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTERDUNGEONS_TIER_2_SIDE_TABLES = [
        'betterdungeons:skeleton_dungeon/chests/common',
        'betterdungeons:skeleton_dungeon/chests/middle',
        'betterdungeons:small_dungeon/chests/loot_piles',
        'betterdungeons:spider_dungeon/chests/egg_room',
        'betterdungeons:zombie_dungeon/chests/common',
        'betterdungeons:zombie_dungeon/chests/special',
        'betterdungeons:zombie_dungeon/chests/tombstone',
    ];

    const BETTERDUNGEONS_TIER_3_SIDE_TABLES = [
        'betterdungeons:small_nether_dungeon/chests/common',
    ];

    LootJS.modifiers(event => {
        if (BETTERDUNGEONS_TIER_2_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERDUNGEONS_TIER_2_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, false);
        });

        if (BETTERDUNGEONS_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERDUNGEONS_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });
    });

})();
