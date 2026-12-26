// server_scripts/betterwitchhuts/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betterwitchhuts — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTERWITCHHUTS_TIER_1_TABLES = [
        'betterwitchhuts:chests/hut_0',
    ];

    LootJS.modifiers(event => {
        if (BETTERWITCHHUTS_TIER_1_TABLES.length > 0) event.addLootTableModifier(BETTERWITCHHUTS_TIER_1_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 1, false);
        });
    });

})();
