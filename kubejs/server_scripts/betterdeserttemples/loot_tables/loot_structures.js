// server_scripts/betterdeserttemples/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: betterdeserttemples — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const BETTERDESERTTEMPLES_TIER_2_SIDE_TABLES = [
        'betterdeserttemples:chests/food_storage',
        'betterdeserttemples:chests/pot',
        'betterdeserttemples:chests/statue',
        'betterdeserttemples:chests/storage',
        'betterdeserttemples:chests/wardrobe',
    ];

    const BETTERDESERTTEMPLES_TIER_3_SIDE_TABLES = [
        'betterdeserttemples:chests/lab',
        'betterdeserttemples:chests/tomb',
    ];

    const BETTERDESERTTEMPLES_TIER_3_TREASURE_TABLES = [
        'betterdeserttemples:chests/library',
    ];

    const BETTERDESERTTEMPLES_TIER_5_TREASURE_TABLES = [
        'betterdeserttemples:chests/pharaoh_hidden',
        'betterdeserttemples:chests/tomb_pharaoh',
    ];

    LootJS.modifiers(event => {
        if (BETTERDESERTTEMPLES_TIER_2_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERDESERTTEMPLES_TIER_2_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, false);
        });

        if (BETTERDESERTTEMPLES_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(BETTERDESERTTEMPLES_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (BETTERDESERTTEMPLES_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(BETTERDESERTTEMPLES_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });

        if (BETTERDESERTTEMPLES_TIER_5_TREASURE_TABLES.length > 0) event.addLootTableModifier(BETTERDESERTTEMPLES_TIER_5_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 5, true);
        });
    });

})();
