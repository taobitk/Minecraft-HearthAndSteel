// server_scripts/dungeons_arise_seven_seas/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: dungeons_arise_seven_seas — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const DUNGEONS_ARISE_SEVEN_SEAS_TIER_3_SIDE_TABLES = [
        'dungeons_arise_seven_seas:chests/corsair_corvette/corsair_corvette_barrels',
        'dungeons_arise_seven_seas:chests/corsair_corvette/corsair_corvette_normal',
        'dungeons_arise_seven_seas:chests/small_yacht/small_yacht_barrels',
        'dungeons_arise_seven_seas:chests/small_yacht/small_yacht_normal',
        'dungeons_arise_seven_seas:chests/unicorn_galleon/unicorn_galleon_barrels',
        'dungeons_arise_seven_seas:chests/unicorn_galleon/unicorn_galleon_normal',
        'dungeons_arise_seven_seas:chests/unicorn_galleon/unicorn_galleon_supply',
    ];

    const DUNGEONS_ARISE_SEVEN_SEAS_TIER_3_TREASURE_TABLES = [
        'dungeons_arise_seven_seas:chests/corsair_corvette/corsair_corvette_treasure',
        'dungeons_arise_seven_seas:chests/small_yacht/small_yacht_treasure',
        'dungeons_arise_seven_seas:chests/unicorn_galleon/unicorn_galleon_treasure',
    ];

    const DUNGEONS_ARISE_SEVEN_SEAS_TIER_4_SIDE_TABLES = [
        'dungeons_arise_seven_seas:chests/pirate_junk/pirate_junk_barrels',
        'dungeons_arise_seven_seas:chests/pirate_junk/pirate_junk_normal',
        'dungeons_arise_seven_seas:chests/pirate_junk/pirate_junk_supply',
        'dungeons_arise_seven_seas:chests/victory_frigate/victory_frigate_barrels',
        'dungeons_arise_seven_seas:chests/victory_frigate/victory_frigate_normal_lower',
        'dungeons_arise_seven_seas:chests/victory_frigate/victory_frigate_normal_upper',
        'dungeons_arise_seven_seas:chests/victory_frigate/victory_frigate_supply',
    ];

    const DUNGEONS_ARISE_SEVEN_SEAS_TIER_4_TREASURE_TABLES = [
        'dungeons_arise_seven_seas:chests/pirate_junk/pirate_junk_treasure',
        'dungeons_arise_seven_seas:chests/victory_frigate/victory_frigate_treasure',
    ];

    LootJS.modifiers(event => {
        if (DUNGEONS_ARISE_SEVEN_SEAS_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_SEVEN_SEAS_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (DUNGEONS_ARISE_SEVEN_SEAS_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_SEVEN_SEAS_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });

        if (DUNGEONS_ARISE_SEVEN_SEAS_TIER_4_SIDE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_SEVEN_SEAS_TIER_4_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, false);
        });

        if (DUNGEONS_ARISE_SEVEN_SEAS_TIER_4_TREASURE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_SEVEN_SEAS_TIER_4_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, true);
        });
    });

})();
