// server_scripts/takesapillage/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: takesapillage — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const TAKESAPILLAGE_TIER_3_SIDE_TABLES = [
        'takesapillage:chests/bastille/church',
        'takesapillage:chests/bastille/farm',
        'takesapillage:chests/bastille/gallows',
        'takesapillage:chests/bastille/graveyard',
    ];

    const TAKESAPILLAGE_TIER_3_TREASURE_TABLES = [
        'takesapillage:chests/bastille/center',
    ];

    LootJS.modifiers(event => {
        if (TAKESAPILLAGE_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(TAKESAPILLAGE_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (TAKESAPILLAGE_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(TAKESAPILLAGE_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });
    });

})();
