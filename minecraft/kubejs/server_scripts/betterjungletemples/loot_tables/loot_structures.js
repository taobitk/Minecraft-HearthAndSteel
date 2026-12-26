// server_scripts/betterjungletemples/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betterjungletemples — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTERJUNGLETEMPLES_TIER_3_SIDE_TABLES = [
        'betterjungletemples:archaeology/emerald',
        'betterjungletemples:chests/campsite',
    ];

    const BETTERJUNGLETEMPLES_TIER_3_TREASURE_TABLES = [
        'betterjungletemples:chests/treasure',
    ];

    LootJS.modifiers(event => {
        if (BETTERJUNGLETEMPLES_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERJUNGLETEMPLES_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (BETTERJUNGLETEMPLES_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(BETTERJUNGLETEMPLES_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });
    });

})();
