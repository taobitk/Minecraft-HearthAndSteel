// server_scripts/dungeons_arise/loot_tables/loot_structures.js
// -----------------------------------------------------------------
// Hệ thống Loot 5 Bậc (Khóa cứng budget theo công trình + sàn tài nguyên)
// Mod: dungeons_arise — ủy quyền xử lý sang common/loot_budget_tracker.js
// -----------------------------------------------------------------

(() => {
    const DUNGEONS_ARISE_TIER_2_SIDE_TABLES = [
        'dungeons_arise:chests/abandoned_temple/abandoned_temple_entrance',
        'dungeons_arise:chests/abandoned_temple/abandoned_temple_map',
        'dungeons_arise:chests/abandoned_temple/abandoned_temple_top',
        'dungeons_arise:chests/fishing_hut/fishing_hut_barrels',
        'dungeons_arise:chests/giant_mushroom/red_giant_mushroom',
        'dungeons_arise:chests/giant_mushroom/twin_giant_mushroom',
        'dungeons_arise:chests/greenwood_pub/greenwood_pub_barrels_hallways',
        'dungeons_arise:chests/greenwood_pub/greenwood_pub_barrels_normal',
        'dungeons_arise:chests/greenwood_pub/greenwood_pub_normal',
        'dungeons_arise:chests/illager_campsite/illager_campsite_map',
        'dungeons_arise:chests/illager_campsite/illager_campsite_supply',
        'dungeons_arise:chests/illager_campsite/illager_campsite_tent',
        'dungeons_arise:chests/illager_windmill/illager_windmill_barrels',
        'dungeons_arise:chests/jungle_tree_house/jungle_tree_house_barrels',
        'dungeons_arise:chests/jungle_tree_house/jungle_tree_house_normal',
        'dungeons_arise:chests/merchant_campsite/merchant_campsite_map',
        'dungeons_arise:chests/merchant_campsite/merchant_campsite_supply',
        'dungeons_arise:chests/merchant_campsite/merchant_campsite_tent',
        'dungeons_arise:chests/monastery/monastery_barrels',
        'dungeons_arise:chests/monastery/monastery_bridges',
        'dungeons_arise:chests/monastery/monastery_map',
        'dungeons_arise:chests/small_blimp/small_blimp_coal_storage',
        'dungeons_arise:chests/small_blimp/small_blimp_redstone_chamber',
        'dungeons_arise:chests/small_prairie_house/small_prairie_house_barrels',
        'dungeons_arise:chests/small_prairie_house/small_prairie_house_normal',
        'dungeons_arise:chests/small_prairie_house/small_prairie_house_ruined',
    ];

    const DUNGEONS_ARISE_TIER_2_TREASURE_TABLES = [
        'dungeons_arise:chests/illager_windmill/illager_windmill_treasure',
        'dungeons_arise:chests/jungle_tree_house/jungle_tree_house_treasure',
        'dungeons_arise:chests/small_blimp/small_blimp_treasure',
    ];

    const DUNGEONS_ARISE_TIER_3_SIDE_TABLES = [
        'dungeons_arise:chests/bandit_towers/bandit_towers_barrels',
        'dungeons_arise:chests/bandit_towers/bandit_towers_gardens',
        'dungeons_arise:chests/bandit_towers/bandit_towers_normal',
        'dungeons_arise:chests/bandit_towers/bandit_towers_rooms',
        'dungeons_arise:chests/bandit_towers/bandit_towers_supply',
        'dungeons_arise:chests/bathhouse/bathhouse_barrels',
        'dungeons_arise:chests/bathhouse/bathhouse_normal',
        'dungeons_arise:chests/heavenly_rider/heavenly_rider_barrels',
        'dungeons_arise:chests/heavenly_rider/heavenly_rider_normal',
        'dungeons_arise:chests/illager_corsair/illager_corsair_barrels',
        'dungeons_arise:chests/illager_corsair/illager_corsair_supply',
        'dungeons_arise:chests/illager_fort/illager_fort_barrels',
        'dungeons_arise:chests/illager_fort/illager_fort_normal',
        'dungeons_arise:chests/illager_galley/illager_galley_barrels',
        'dungeons_arise:chests/illager_galley/illager_galley_supply',
        'dungeons_arise:chests/infested_temple/infested_temple_room_bookshelf',
        'dungeons_arise:chests/infested_temple/infested_temple_room_forge',
        'dungeons_arise:chests/infested_temple/infested_temple_room_garden',
        'dungeons_arise:chests/infested_temple/infested_temple_room_normal',
        'dungeons_arise:chests/infested_temple/infested_temple_room_supply',
        'dungeons_arise:chests/infested_temple/infested_temple_room_table',
        'dungeons_arise:chests/lighthouse/lighthouse_top',
        'dungeons_arise:chests/mining_system/mining_system_barrels',
        'dungeons_arise:chests/mushroom_house/mushroom_house_barrels',
        'dungeons_arise:chests/mushroom_house/mushroom_house_normal',
        'dungeons_arise:chests/mushroom_mines/mushroom_mines_barrels',
        'dungeons_arise:chests/mushroom_mines/mushroom_mines_ores',
        'dungeons_arise:chests/mushroom_mines/mushroom_mines_tools',
        'dungeons_arise:chests/mushroom_village/mushroom_village_barrels',
        'dungeons_arise:chests/plague_asylum/plague_asylum_barrels',
        'dungeons_arise:chests/plague_asylum/plague_asylum_cells',
        'dungeons_arise:chests/plague_asylum/plague_asylum_normal',
        'dungeons_arise:chests/plague_asylum/plague_asylum_potions',
        'dungeons_arise:chests/plague_asylum/plague_asylum_storage',
        'dungeons_arise:chests/scorched_mines/scorched_mines_barrels',
        'dungeons_arise:chests/scorched_mines/scorched_mines_housing',
        'dungeons_arise:chests/scorched_mines/scorched_mines_hub',
        'dungeons_arise:chests/scorched_mines/scorched_mines_normal',
        'dungeons_arise:chests/undead_pirate_ship/undead_pirate_ship_barrels',
        'dungeons_arise:chests/undead_pirate_ship/undead_pirate_ship_enchants',
        'dungeons_arise:chests/undead_pirate_ship/undead_pirate_ship_supply',
    ];

    const DUNGEONS_ARISE_TIER_3_TREASURE_TABLES = [
        'dungeons_arise:chests/bandit_towers/bandit_towers_treasure',
        'dungeons_arise:chests/ceryneian_hind/ceryneian_hind_treasure',
        'dungeons_arise:chests/heavenly_rider/heavenly_rider_treasure',
        'dungeons_arise:chests/illager_corsair/illager_corsair_treasure',
        'dungeons_arise:chests/illager_fort/illager_fort_treasure',
        'dungeons_arise:chests/illager_galley/illager_galley_treasure',
        'dungeons_arise:chests/infested_temple/infested_temple_top_treasure',
        'dungeons_arise:chests/mines_treasure_big',
        'dungeons_arise:chests/mines_treasure_medium',
        'dungeons_arise:chests/mines_treasure_small',
        'dungeons_arise:chests/mining_system/mining_system_treasure',
        'dungeons_arise:chests/mushroom_house/mushroom_house_treasure',
        'dungeons_arise:chests/mushroom_mines/mushroom_mines_treasure',
        'dungeons_arise:chests/mushroom_village/mushroom_village_treasure',
        'dungeons_arise:chests/plague_asylum/plague_asylum_treasure',
        'dungeons_arise:chests/scorched_mines/scorched_mines_treasure',
        'dungeons_arise:chests/typhon/typhon_treasure',
        'dungeons_arise:chests/undead_pirate_ship/undead_pirate_ship_treasure',
    ];

    const DUNGEONS_ARISE_TIER_4_SIDE_TABLES = [
        'dungeons_arise:chests/aviary/aviary_barrels',
        'dungeons_arise:chests/aviary/aviary_normal',
        'dungeons_arise:chests/bandit_village/bandit_village_barrels',
        'dungeons_arise:chests/bandit_village/bandit_village_normal',
        'dungeons_arise:chests/bandit_village/bandit_village_supply',
        'dungeons_arise:chests/bandit_village/bandit_village_tents',
        'dungeons_arise:chests/foundry/foundry_chains',
        'dungeons_arise:chests/foundry/foundry_lava_pit',
        'dungeons_arise:chests/foundry/foundry_normal',
        'dungeons_arise:chests/foundry/foundry_passage_exterior',
        'dungeons_arise:chests/foundry/foundry_passage_normal',
        'dungeons_arise:chests/heavenly_challenger/heavenly_challenger_normal',
        'dungeons_arise:chests/heavenly_challenger/heavenly_challenger_supply',
        'dungeons_arise:chests/heavenly_challenger/heavenly_challenger_theater',
        'dungeons_arise:chests/heavenly_conqueror/heavenly_conqueror_barrels',
        'dungeons_arise:chests/heavenly_conqueror/heavenly_conqueror_normal',
        'dungeons_arise:chests/keep_kayra/keep_kayra_garden_normal',
        'dungeons_arise:chests/keep_kayra/keep_kayra_normal',
        'dungeons_arise:chests/mechanical_nest/mechanical_nest_equipment',
        'dungeons_arise:chests/mechanical_nest/mechanical_nest_normal',
        'dungeons_arise:chests/mechanical_nest/mechanical_nest_supply',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_gardens',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_normal',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_rooms',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_supply',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_towers',
        'dungeons_arise:chests/thornborn_towers/thornborn_towers_barrels',
        'dungeons_arise:chests/thornborn_towers/thornborn_towers_rooms',
    ];

    const DUNGEONS_ARISE_TIER_4_TREASURE_TABLES = [
        'dungeons_arise:chests/aviary/aviary_treasure',
        'dungeons_arise:chests/heavenly_challenger/heavenly_challenger_treasure',
        'dungeons_arise:chests/heavenly_conqueror/heavenly_conqueror_treasure',
        'dungeons_arise:chests/keep_kayra/keep_kayra_garden_treasure',
        'dungeons_arise:chests/keep_kayra/keep_kayra_library_normal',
        'dungeons_arise:chests/keep_kayra/keep_kayra_library_treasure',
        'dungeons_arise:chests/mechanical_nest/mechanical_nest_treasure',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_library',
        'dungeons_arise:chests/thornborn_towers/thornborn_towers_top_rooms',
        'dungeons_arise:chests/thornborn_towers/thornborn_towers_top_treasure',
    ];

    const DUNGEONS_ARISE_TIER_5_TREASURE_TABLES = [
        'dungeons_arise:chests/foundry/foundry_treasure',
        'dungeons_arise:chests/keep_kayra/keep_kayra_treasure',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_elite',
        'dungeons_arise:chests/shiraz_palace/shiraz_palace_treasure',
    ];

    LootJS.modifiers(event => {
        if (DUNGEONS_ARISE_TIER_2_SIDE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_2_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, false);
        });

        if (DUNGEONS_ARISE_TIER_2_TREASURE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_2_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 2, true);
        });

        if (DUNGEONS_ARISE_TIER_3_SIDE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_3_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, false);
        });

        if (DUNGEONS_ARISE_TIER_3_TREASURE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_3_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 3, true);
        });

        if (DUNGEONS_ARISE_TIER_4_SIDE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_4_SIDE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, false);
        });

        if (DUNGEONS_ARISE_TIER_4_TREASURE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_4_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 4, true);
        });

        if (DUNGEONS_ARISE_TIER_5_TREASURE_TABLES.length > 0) event.addLootTableModifier(DUNGEONS_ARISE_TIER_5_TREASURE_TABLES).apply(ctx => {
            global.applyStructureBudgetLoot(ctx, 5, true);
        });
    });

})();
