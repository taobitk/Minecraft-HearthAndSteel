// server_scripts/common/recipes/add_armor_upgrade_chains.js
// -----------------------------------------------------------------
// Two linear Crafting Table armor upgrade chains using the reusable
// global.keepGearNbt(sourceId) helper so Enchantments (uncapped /
// Tool Leveling), RepairCost, custom names, and mod NBT are preserved!
//
// 1. Tanker Branch:
//    iron_* -> golden_* -> kubejs:emerald_* -> diamond_* -> netherite_*
//           -> efn:ruinfighter_* (nether_star) | efn:duskfire_* (deepdark_heart)
//
// 2. WoM Health Branch:
//    iron_* -> wom:golden_* -> wom:emerald_* -> wom:diamond_* -> wom:netherite_*
//           -> kubejs:phantom_* (nether_star OR deepdark_heart)
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    const SLOTS = ['helmet', 'chestplate', 'leggings', 'boots'];

    const WOM_PIECES = {
        golden:    ['wom:golden_monocle',     'wom:golden_kit',          'wom:golden_chrono',       'wom:golden_mokassin'],
        emerald:   ['wom:emerald_earrings',   'wom:emerald_chakra',      'wom:emerald_tasset',      'wom:emerald_anklebracelet'],
        diamond:   ['wom:diamond_crown',      'wom:diamond_armbracelet', 'wom:diamond_legtopseal',  'wom:diamond_legbottomseal'],
        netherite: ['wom:netherite_mask',     'wom:netherite_chains',    'wom:netherite_belt',      'wom:netherite_manicle']
    };

    const addKeep = (outId, pattern, keys, sourceId, recipeId) => {
        if (!Item.exists(outId) || !Item.exists(sourceId)) return;
        event.shaped(outId, pattern, keys)
            .id(recipeId)
            .modifyResult(global.keepGearNbt(sourceId));
    };

    SLOTS.forEach((slot, i) => {
        let iron    = `minecraft:iron_${slot}`;
        let gold    = `minecraft:golden_${slot}`;
        let emerald = `kubejs:emerald_${slot}`;
        let diamond = `minecraft:diamond_${slot}`;
        let neth    = `minecraft:netherite_${slot}`;
        let ruin    = `efn:ruinfighter_${slot}`;
        let dusk    = `efn:duskfire_${slot}`;
        let phantom = `kubejs:phantom_${slot}`;

        let wGold = WOM_PIECES.golden[i];
        let wEm   = WOM_PIECES.emerald[i];
        let wDia  = WOM_PIECES.diamond[i];
        let wNeth = WOM_PIECES.netherite[i];

        // Remove old competing recipes for upgraded outputs
        let toRemove = [gold, emerald, diamond, neth, ruin, dusk, phantom, wGold, wEm, wDia, wNeth];
        toRemove.forEach(id => {
            if (Item.exists(id)) event.remove({ output: id });
        });

        // =========================================================
        // 1. TANKER BRANCH
        // =========================================================
        // iron + 8 gold -> golden
        addKeep(gold, [
            'GGG',
            'GXG',
            'GGG'
        ], { G: 'minecraft:gold_ingot', X: iron }, iron, `kubejs:upg_tank_gold_${slot}`);

        // golden + 1 emerald + 4 diamond + 3 gold -> kubejs:emerald
        addKeep(emerald, [
            'DED',
            'GXG',
            'DGD'
        ], {
            E: 'minecraft:emerald',
            D: 'minecraft:diamond',
            G: 'minecraft:gold_ingot',
            X: gold
        }, gold, `kubejs:upg_tank_emerald_${slot}`);

        // kubejs:emerald + 8 diamond -> diamond
        addKeep(diamond, [
            'DDD',
            'DXD',
            'DDD'
        ], { D: 'minecraft:diamond', X: emerald }, emerald, `kubejs:upg_tank_diamond_${slot}`);

        // diamond + 3 netherite_ingot + 5 golden_apple -> netherite
        addKeep(neth, [
            'ANA',
            'NXN',
            'AAA'
        ], {
            A: 'minecraft:golden_apple',
            N: 'minecraft:netherite_ingot',
            X: diamond
        }, diamond, `kubejs:upg_tank_netherite_${slot}`);

        // netherite + nether_star -> efn:ruinfighter
        if (Platform.isLoaded('efn')) {
            addKeep(ruin, [
                ' S ',
                ' X ',
                '   '
            ], { S: 'minecraft:nether_star', X: neth }, neth, `kubejs:upg_tank_ruinfighter_${slot}`);

            // netherite + deepdark_heart -> efn:duskfire
            addKeep(dusk, [
                ' H ',
                ' X ',
                '   '
            ], { H: 'efn:deepdark_heart', X: neth }, neth, `kubejs:upg_tank_duskfire_${slot}`);
        }

        // =========================================================
        // 2. WOM HEALTH BRANCH
        // =========================================================
        if (Platform.isLoaded('wom')) {
            // iron + 1 golden_apple + 7 iron -> wom:golden
            addKeep(wGold, [
                'IAI',
                'IXI',
                'III'
            ], {
                I: 'minecraft:iron_ingot',
                A: 'minecraft:golden_apple',
                X: iron
            }, iron, `kubejs:upg_wom_gold_${slot}`);

            // wom:golden + 1 emerald + 1 golden_apple + 3 diamond + 3 iron (9 slots max in 3x3) -> wom:emerald
            addKeep(wEm, [
                'DAE',
                'IXI',
                'DID'
            ], {
                E: 'minecraft:emerald',
                A: 'minecraft:golden_apple',
                D: 'minecraft:diamond',
                I: 'minecraft:iron_ingot',
                X: wGold
            }, wGold, `kubejs:upg_wom_emerald_${slot}`);

            // wom:emerald + 8 diamond -> wom:diamond
            addKeep(wDia, [
                'DDD',
                'DXD',
                'DDD'
            ], { D: 'minecraft:diamond', X: wEm }, wEm, `kubejs:upg_wom_diamond_${slot}`);

            // wom:diamond + 3 netherite_ingot + 5 golden_apple -> wom:netherite
            addKeep(wNeth, [
                'ANA',
                'NXN',
                'AAA'
            ], {
                A: 'minecraft:golden_apple',
                N: 'minecraft:netherite_ingot',
                X: wDia
            }, wDia, `kubejs:upg_wom_netherite_${slot}`);

            // wom:netherite + nether_star OR deepdark_heart -> kubejs:phantom
            addKeep(phantom, [
                ' S ',
                ' X ',
                '   '
            ], { S: 'minecraft:nether_star', X: wNeth }, wNeth, `kubejs:upg_wom_phantom_star_${slot}`);

            if (Platform.isLoaded('efn')) {
                addKeep(phantom, [
                    ' H ',
                    ' X ',
                    '   '
                ], { H: 'efn:deepdark_heart', X: wNeth }, wNeth, `kubejs:upg_wom_phantom_heart_${slot}`);
            }
        }
    });
});
