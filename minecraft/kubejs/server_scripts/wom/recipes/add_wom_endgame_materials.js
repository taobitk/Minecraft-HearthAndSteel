// server_scripts/wom/recipes/add_wom_endgame_materials.js
// -----------------------------------------------------------------
// Công thức cho 2 nguyên liệu Endgame của Weapons of Miracles:
// - wom:demon_seal:          1 nether_star + 4 gold_ingot + 4 diamond
// - wom:eternal_fire_arcane: 4 netherite_ingot + 4 diamond + 1 blaze_rod
// Giúp khép kín đường chế Satsujin, Antitheus và Solar.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('wom')) return;

    event.shaped('wom:demon_seal', [
        'GDG',
        'DND',
        'GDG'
    ], {
        G: 'minecraft:gold_ingot',
        D: 'minecraft:diamond',
        N: 'minecraft:nether_star'
    }).id('kubejs:craft_wom_demon_seal');

    event.shaped('wom:eternal_fire_arcane', [
        'DMD',
        'MBM',
        'DMD'
    ], {
        D: 'minecraft:diamond',
        M: 'minecraft:netherite_ingot',
        B: 'minecraft:blaze_rod'
    }).id('kubejs:craft_wom_eternal_fire_arcane');
});
