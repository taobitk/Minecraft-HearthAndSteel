// server_scripts/prefab/recipes/rebalance_tier1_houses.js
// Makes Prefab tier-1 starter buildings affordable and proportional to early-game materials.

ServerEvents.recipes(event => {
    const tier1Ids = [
        'prefab:item_house',
        'prefab:item_farm',
        'prefab:item_mineshaft_entrance',
        'prefab:item_villager_houses',
        'prefab:item_warehouse',
        'prefab:item_watch_tower',
        'prefab:item_modern_buildings',
        'prefab:item_aqua_base'
    ];

    tier1Ids.forEach(id => event.remove({ output: id }));

    // Starter House: crafting table, furnace, any bed, 2 chests, 3 logs, 2 cobblestone
    event.shaped('prefab:item_house', [
        'LCL',
        'BFT',
        'CHC'
    ], {
        L: '#minecraft:logs',
        C: 'minecraft:cobblestone',
        B: '#minecraft:beds',
        F: 'minecraft:furnace',
        T: 'minecraft:crafting_table',
        H: 'minecraft:chest'
    });

    // Starter Farm: 3 wheat seeds, 1 water bucket, 2 logs, 3 dirt
    event.shaped('prefab:item_farm', [
        'SSS',
        'LWL',
        'DDD'
    ], {
        S: 'minecraft:wheat_seeds',
        L: '#minecraft:logs',
        W: 'minecraft:water_bucket',
        D: 'minecraft:dirt'
    });

    // Mineshaft Entrance: 1 iron pickaxe, 4 cobblestone, 3 logs, 1 torch
    event.shaped('prefab:item_mineshaft_entrance', [
        'LPL',
        'CTC',
        'CLC'
    ], {
        L: '#minecraft:logs',
        P: 'minecraft:iron_pickaxe',
        C: 'minecraft:cobblestone',
        T: 'minecraft:torch'
    });

    // Villager Houses: 4 logs, 3 cobblestone, 2 glass
    event.shaped('prefab:item_villager_houses', [
        'LLL',
        'GLG',
        'CCC'
    ], {
        L: '#minecraft:logs',
        G: 'minecraft:glass',
        C: 'minecraft:cobblestone'
    });

    // Warehouse (tier 1): 2 chests, 4 logs, 3 cobblestone
    event.shaped('prefab:item_warehouse', [
        'LLL',
        'HLH',
        'CCC'
    ], {
        L: '#minecraft:logs',
        H: 'minecraft:chest',
        C: 'minecraft:cobblestone'
    });

    // Watch Tower: 6 cobblestone, 2 logs, 1 torch
    event.shaped('prefab:item_watch_tower', [
        'CCC',
        'LTL',
        'CCC'
    ], {
        C: 'minecraft:cobblestone',
        L: '#minecraft:logs',
        T: 'minecraft:torch'
    });

    // Modern Buildings (tier 1): 4 cobblestone, 2 glass, 2 iron ingots, 1 torch
    event.shaped('prefab:item_modern_buildings', [
        'GCG',
        'ITI',
        'CCC'
    ], {
        G: 'minecraft:glass',
        C: 'minecraft:cobblestone',
        I: 'minecraft:iron_ingot',
        T: 'minecraft:torch'
    });

    // Aqua Base (tier 1): 3 glass, 4 cobblestone, 1 water bucket, 1 torch
    event.shaped('prefab:item_aqua_base', [
        'GGG',
        'CWC',
        'CTC'
    ], {
        G: 'minecraft:glass',
        C: 'minecraft:cobblestone',
        W: 'minecraft:water_bucket',
        T: 'minecraft:torch'
    });
});
