// server_scripts/invincible_dmc/recipes/add_dmc_weapons.js
// -----------------------------------------------------------------
// Nhóm 1 - Siêu Đỉnh (DevilMineCraft, AN=200%, MS=10):
// Quy tắc user: chọn đúng 1 trong 4 vật phẩm lõi Boss cuối
//   (nether_star | wom:demon_seal | efn:deepdark_heart | dragon_egg)
//   + 6 netherite_ingot + vũ khí nền (epicfight:netherite_tachi).
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('invincible_dmc')) return;

    const weapons = [
        'invincible_dmc:devil_sword_vergil',
        'invincible_dmc:yamato_dmc4',
        'invincible_dmc:yamato_dmc5',
        'invincible_dmc:yamato_dmc5_bd',
        'invincible_dmc:yamato_dmc5_mini'
    ];
    weapons.forEach(out => event.remove({ output: out }));

    // 1. Devil Sword Vergil -> Dragon Egg
    event.shaped('invincible_dmc:devil_sword_vergil', [
        'DED',
        'GTG',
        ' B '
    ], {
        E: 'minecraft:dragon_egg',
        B: 'minecraft:netherite_block',
        D: 'minecraft:diamond_block',
        G: 'minecraft:gold_block',
        T: 'epicfight:netherite_tachi'
    }).id('kubejs:craft_dmc_devil_sword_vergil');

    // 2. Yamato DMC4 -> Demon Seal
    event.shaped('invincible_dmc:yamato_dmc4', [
        'DSD',
        'GTG',
        ' B '
    ], {
        S: 'wom:demon_seal',
        B: 'minecraft:netherite_block',
        D: 'minecraft:diamond_block',
        G: 'minecraft:gold_block',
        T: 'epicfight:netherite_tachi'
    }).id('kubejs:craft_dmc_yamato_dmc4');

    // 3. Yamato DMC5 -> Warden Heart (efn:deepdark_heart)
    event.shaped('invincible_dmc:yamato_dmc5', [
        'DHD',
        'GTG',
        ' B '
    ], {
        H: 'efn:deepdark_heart',
        B: 'minecraft:netherite_block',
        D: 'minecraft:diamond_block',
        G: 'minecraft:gold_block',
        T: 'epicfight:netherite_tachi'
    }).id('kubejs:craft_dmc_yamato_dmc5');

    // 4. Yamato DMC5-EX -> Nether Star
    event.shaped('invincible_dmc:yamato_dmc5_bd', [
        'DND',
        'GTG',
        ' B '
    ], {
        N: 'minecraft:nether_star',
        B: 'minecraft:netherite_block',
        D: 'minecraft:diamond_block',
        G: 'minecraft:gold_block',
        T: 'epicfight:netherite_tachi'
    }).id('kubejs:craft_dmc_yamato_dmc5_bd');

    // 5. Yamato DMC5-Mini -> Warden Heart (efn:deepdark_heart)
    event.shaped('invincible_dmc:yamato_dmc5_mini', [
        'DHD',
        'ATA',
        ' B '
    ], {
        H: 'efn:deepdark_heart',
        A: 'minecraft:amethyst_block',
        B: 'minecraft:netherite_block',
        D: 'minecraft:diamond_block',
        T: 'epicfight:netherite_tachi'
    }).id('kubejs:craft_dmc_yamato_dmc5_mini');
});
