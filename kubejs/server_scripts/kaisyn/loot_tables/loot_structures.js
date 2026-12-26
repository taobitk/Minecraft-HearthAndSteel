// server_scripts/kaisyn/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: kaisyn — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const KAISYN_TIER_1_TABLES = [
        'kaisyn:village/exclusives/village_classic_blacksmith',
        'kaisyn:village/exclusives/village_mediterranean_house',
        'kaisyn:village/exclusives/village_piglin_barrel',
        'kaisyn:village/exclusives/village_piglin_house',
        'kaisyn:village/exclusives/village_wandering_trader_hut',
        'kaisyn:village/village_badlands_house',
        'kaisyn:village/village_jungle_house',
        'kaisyn:village/village_mushroom_house',
        'kaisyn:village/village_swamp_house',
    ];

    const KAISYN_TIER_2_TREASURE_TABLES = [
        'kaisyn:outpost/common/armory',
        'kaisyn:outpost/common/food',
        'kaisyn:outpost/exclusives/outpost_beach_barrel',
        'kaisyn:outpost/exclusives/outpost_mediterranean_barrel',
        'kaisyn:outpost/exclusives/outpost_rustic_barrel',
    ];

    LootJS.modifiers(event => {
        if (KAISYN_TIER_1_TABLES.length > 0) event.addLootTableModifier(KAISYN_TIER_1_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 1, false);
        });

        if (KAISYN_TIER_2_TREASURE_TABLES.length > 0) event.addLootTableModifier(KAISYN_TIER_2_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, true);
        });
    });

})();
