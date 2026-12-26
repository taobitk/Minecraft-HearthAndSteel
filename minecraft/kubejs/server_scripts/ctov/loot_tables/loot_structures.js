// server_scripts/ctov/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: ctov — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const CTOV_TIER_1_TABLES = [
        'ctov:chests/village/village_badlands_house',
        'ctov:chests/village/village_bakery',
        'ctov:chests/village/village_beach_house',
        'ctov:chests/village/village_dark_forest_house',
        'ctov:chests/village/village_farm',
        'ctov:chests/village/village_forager',
        'ctov:chests/village/village_jungle_house',
        'ctov:chests/village/village_library',
        'ctov:chests/village/village_mountain_house',
        'ctov:chests/village/village_mushroom_house',
        'ctov:chests/village/village_smith',
        'ctov:chests/village/village_swamp_house',
    ];

    LootJS.modifiers(event => {
        if (CTOV_TIER_1_TABLES.length > 0) event.addLootTableModifier(CTOV_TIER_1_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 1, false);
        });
    });

})();
