// server_scripts/betterfortresses/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betterfortresses — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTERFORTRESSES_TIER_3_SIDE_TABLES = [
        'betterfortresses:chests/extra',
        'betterfortresses:chests/hall',
        'betterfortresses:chests/obsidian',
        'betterfortresses:chests/puzzle',
        'betterfortresses:chests/quarters',
        'betterfortresses:chests/storage',
        'betterfortresses:chests/worship',
    ];

    const BETTERFORTRESSES_TIER_3_TREASURE_TABLES = [
        'betterfortresses:chests/beacon',
        'betterfortresses:chests/keep',
    ];

    LootJS.modifiers(event => {
        if (BETTERFORTRESSES_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERFORTRESSES_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (BETTERFORTRESSES_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(BETTERFORTRESSES_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });
    });

})();
