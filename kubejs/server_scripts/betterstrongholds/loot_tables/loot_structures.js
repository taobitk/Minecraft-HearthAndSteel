// server_scripts/betterstrongholds/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betterstrongholds — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTERSTRONGHOLDS_TIER_4_SIDE_TABLES = [
        'betterstrongholds:chests/armoury',
        'betterstrongholds:chests/cmd_yung',
        'betterstrongholds:chests/common',
        'betterstrongholds:chests/crypt',
        'betterstrongholds:chests/mess',
        'betterstrongholds:chests/prison_lg',
        'betterstrongholds:chests/trap',
    ];

    const BETTERSTRONGHOLDS_TIER_4_TREASURE_TABLES = [
        'betterstrongholds:chests/grand_library',
        'betterstrongholds:chests/library_md',
        'betterstrongholds:chests/treasure',
    ];

    LootJS.modifiers(event => {
        if (BETTERSTRONGHOLDS_TIER_4_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERSTRONGHOLDS_TIER_4_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, false);
        });

        if (BETTERSTRONGHOLDS_TIER_4_TREASURE_TABLES.length > 0) event.addLootTableModifier(BETTERSTRONGHOLDS_TIER_4_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, true);
        });
    });

})();
