// server_scripts/common/recipes/add_godtier_weapons.js
// -----------------------------------------------------------------
// Nhóm 1 - Siêu Đỉnh (5 vũ khí biểu tượng, sẽ được user buff chỉ số sau)
// Quy tắc user: chọn đúng 1 trong 4 vật phẩm lõi Boss cuối
//   (nether_star | wom:demon_seal | efn:deepdark_heart | dragon_egg)
//   + netherite_ingot + vũ khí nền.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (Platform.isLoaded('efn')) {
        // HF Murasama -> Warden Heart (efn:deepdark_heart) + netherite_block + 2 diamond_block + gold_block
        event.remove({ output: 'efn:hf_murasama' });
        event.shaped('efn:hf_murasama', [
            'DHD',
            'GTG',
            ' B '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            H: 'efn:deepdark_heart',
            T: 'epicfight:netherite_tachi'
        }).id('kubejs:craft_god_efn_hf_murasama');

        // Crimson Moon -> cheaper unique buff weapon (6 netherite + 1 diamond_block, no boss core)
        event.remove({ output: 'efn:crimson_moon' });
        event.shaped('efn:crimson_moon', [
            'MDM',
            'MGM',
            'M M'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'epicfight:netherite_greatsword'
        }).id('kubejs:craft_god_efn_crimson_moon');
    }

    if (Platform.isLoaded('wom')) {
        // Satsujin -> Demon Seal
        event.remove({ output: 'wom:satsujin' });
        event.shaped('wom:satsujin', [
            'DSD',
            'GUG',
            ' B '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            S: 'wom:demon_seal',
            U: 'epicfight:uchigatana'
        }).id('kubejs:craft_god_wom_satsujin');

        // Antitheus -> Nether Star
        event.remove({ output: 'wom:antitheus' });
        event.shaped('wom:antitheus', [
            'DND',
            'GSG',
            ' B '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            N: 'minecraft:nether_star',
            S: 'epicfight:netherite_spear'
        }).id('kubejs:craft_god_wom_antitheus');
    }

    if (Platform.isLoaded('cdmoveset')) {
        // Yamato (Resurrection) -> Dragon Egg
        event.remove({ output: 'cdmoveset:yamato' });
        event.shaped('cdmoveset:yamato', [
            'DED',
            'GKG',
            ' B '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            E: 'minecraft:dragon_egg',
            K: 'cdmoveset:katana'
        }).id('kubejs:craft_god_cdmoveset_yamato');
    }
});
