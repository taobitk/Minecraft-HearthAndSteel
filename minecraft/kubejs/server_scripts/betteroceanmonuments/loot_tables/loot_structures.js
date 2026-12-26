// server_scripts/betteroceanmonuments/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betteroceanmonuments — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTEROCEANMONUMENTS_TIER_4_TREASURE_TABLES = [
        'betteroceanmonuments:chests/upper_side_chamber',
    ];

    LootJS.modifiers(event => {
        if (BETTEROCEANMONUMENTS_TIER_4_TREASURE_TABLES.length > 0) event.addLootTableModifier(BETTEROCEANMONUMENTS_TIER_4_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, true);
        });
    });

})();
