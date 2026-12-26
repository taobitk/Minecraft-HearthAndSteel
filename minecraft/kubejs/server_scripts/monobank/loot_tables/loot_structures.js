// server_scripts/monobank/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: monobank — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const MONOBANK_TIER_1_TABLES = [
        'monobank:monobank/village/badlands',
        'monobank:monobank/village/beach',
        'monobank:monobank/village/dark_forest',
        'monobank:monobank/village/jungle',
        'monobank:monobank/village/mountain',
        'monobank:monobank/village/mushroom',
        'monobank:monobank/village/swamp',
    ];

    LootJS.modifiers(event => {
        if (MONOBANK_TIER_1_TABLES.length > 0) event.addLootTableModifier(MONOBANK_TIER_1_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 1, false);
        });
    });

})();
