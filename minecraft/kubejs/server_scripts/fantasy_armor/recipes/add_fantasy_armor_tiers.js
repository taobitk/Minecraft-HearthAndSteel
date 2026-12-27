// server_scripts/fantasy_armor/recipes/add_fantasy_armor_tiers.js
// -----------------------------------------------------------------
// Clean zero-overflow Fantasy Armor progression:
//   +0: Stonecutter from minecraft:iron_* (30 sets neatly in 1 grid!)
//   +1..+5: Craft 5 clear upgrade sigils (kubejs:fa_sigil_1..5),
//           then right-click with matching armor piece in off-hand.
//   Set bonus effects ONLY activate when wearing full 4/4 pieces at +5.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('fantasy_armor')) return;

    const SETS = [
        'chess_board_knight', 'crucible_knight', 'dark_cover', 'dark_lord', 'dawncrest',
        'dead_gladiator', 'dragonslayer', 'eclipse_soldier', 'evening_ghost', 'flesh_of_the_feaster',
        'fog_guard', 'forgotten_trace', 'gilded_hunt', 'golden_execution', 'golden_horns',
        'grave_sentinel', 'hero', 'lady_maria', 'malenia', 'old_knight',
        'ornstein', 'redeemer', 'ronin', 'silver_knight', 'spark_of_dawn',
        'sunset_wings', 'thief', 'twinned', 'wandering_wizard', 'wind_worshipper'
    ];
    const SLOTS = ['helmet', 'chestplate', 'leggings', 'boots'];

    // 1. Replace all 120 default moon_crystal recipes with clean Stonecutter (+0 fashion swap)
    SETS.forEach(setName => {
        SLOTS.forEach(slot => {
            let id = `fantasy_armor:${setName}_${slot}`;
            if (!Item.exists(id)) return;
            let ironId = `minecraft:iron_${slot}`;

            event.remove({ output: id });
            event.stonecutting(Item.of(id, '{fa_tier:0}'), ironId)
                .id(`kubejs:fa_cut_${setName}_${slot}`);
        });
    });

    // 2. 5 clear, unique crafting recipes for upgrade sigils (+1..+5)
    // +1 (Gold): 8 gold_ingot
    event.shaped('kubejs:fa_sigil_1', [
        'GGG',
        'G G',
        'GGG'
    ], { G: 'minecraft:gold_ingot' }).id('kubejs:craft_fa_sigil_1');

    // +2 (Emerald): 1 emerald + 4 diamond + 3 gold_ingot
    event.shaped('kubejs:fa_sigil_2', [
        'DED',
        'G G',
        'DGD'
    ], {
        E: 'minecraft:emerald',
        D: 'minecraft:diamond',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_fa_sigil_2');

    // +3 (Diamond): 8 diamond
    event.shaped('kubejs:fa_sigil_3', [
        'DDD',
        'D D',
        'DDD'
    ], { D: 'minecraft:diamond' }).id('kubejs:craft_fa_sigil_3');

    // +4 (Netherite): 3 netherite_ingot + 5 golden_apple
    event.shaped('kubejs:fa_sigil_4', [
        'ANA',
        'N N',
        'AAA'
    ], {
        A: 'minecraft:golden_apple',
        N: 'minecraft:netherite_ingot'
    }).id('kubejs:craft_fa_sigil_4');

    // +5 (Endgame): 1 nether_star OR 1 efn:deepdark_heart
    event.shapeless('kubejs:fa_sigil_5', ['minecraft:nether_star'])
        .id('kubejs:craft_fa_sigil_5_star');

    if (Platform.isLoaded('efn') && Item.exists('efn:deepdark_heart')) {
        event.shapeless('kubejs:fa_sigil_5', ['efn:deepdark_heart'])
            .id('kubejs:craft_fa_sigil_5_heart');
    }
});
