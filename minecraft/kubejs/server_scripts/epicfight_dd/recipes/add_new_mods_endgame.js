// server_scripts/epicfight_dd/recipes/add_new_mods_endgame.js
// -----------------------------------------------------------------
// Cân bằng & khoá Stage cho 24 món Endgame / Đặc biệt còn lại
// (EpicfightDawnDay, epicfight_awaken, Essence) theo trung vị giá pack:
// - T5 (ngang EFN / WoM / Yamato / Satsujin): Vũ khí nền + nether_star + 2 netherite_ingot
// - T4 (Rank 9-10): Vũ khí kim cương/nền + 2 netherite_ingot + echo_shard/gold_block
// - T3 (Rank 8, AN=0%): compressed_iron_ingot + diamond + gold_ingot
// Giữ nguyên epicfight_awaken:darknight_pursuiters (đã đắt ngang EFN).
// Xoá riêng epicfight_awaken:thunder_punishment (công thức skillbook quá rẻ).
// Toàn bộ dùng lại stage_craft_* sẵn có (+0 slot Gacha mới).
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    const hasDD = Platform.isLoaded('epicfight_dd');
    const hasAwaken = Platform.isLoaded('epicfight_awaken');
    const hasEssence = Platform.isLoaded('essence');

    // =================================================================
    // 0. DỌN CÔNG THỨC QUÁ RẺ CẦN GHI ĐÈ
    // =================================================================
    if (hasAwaken) {
        event.remove({ id: 'epicfight_awaken:thunder_punishment' }); // skillbook rẻ (trident + 3 diamond)
        event.remove({ output: 'epicfight_awaken:rage_of_flame' });
        event.remove({ output: 'epicfight_awaken:will_of_king' });
    }
    if (hasDD) {
        event.remove({ output: 'epicfight_dd:blood_knife' });
        event.remove({ output: 'epicfight_dd:milady' });
    }

    // =================================================================
    // A. NHÓM 1 (SIÊU ĐỈNH - 1 lõi boss) & NHÓM 2 (T5 CHUẨN - không nether_star)
    // =================================================================
    if (hasAwaken) {
        // darknight_pursuiters: 1 lõi boss (efn:deepdark_heart) + netherite_block + 2 diamond_block + gold_block
        event.remove({ output: 'epicfight_awaken:darknight_pursuiters' });
        event.shaped('epicfight_awaken:darknight_pursuiters', [
            'DHD',
            'GSG',
            ' B '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            H: 'efn:deepdark_heart',
            S: 'minecraft:netherite_sword'
        }).id('kubejs:craft_end_darknight_pursuiters');

        // rage_of_flame -> 1 nether_star + netherite_block + 2 diamond_block + gold_block
        event.shaped('epicfight_awaken:rage_of_flame', [
            'DND',
            'GLG',
            ' B '
        ], {
            N: 'minecraft:nether_star',
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            L: 'epicfight:netherite_longsword'
        }).id('kubejs:craft_end_rage_of_flame');

        // will_of_king -> 1 dragon_egg + netherite_block + 2 diamond_block + gold_block
        event.shaped('epicfight_awaken:will_of_king', [
            'DED',
            'GLG',
            ' B '
        ], {
            E: 'minecraft:dragon_egg',
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            L: 'epicfight:netherite_longsword'
        }).id('kubejs:craft_end_will_of_king');

        // blood_blade -> 1 wom:demon_seal + netherite_block + 2 diamond_block + gold_block
        event.shaped('epicfight_awaken:blood_blade', [
            'DSD',
            'GTG',
            ' B '
        ], {
            S: 'wom:demon_seal',
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            T: 'epicfight:netherite_tachi'
        }).id('kubejs:craft_end_blood_blade');
    }

    // essence:withered_greataxe moved to First-Kill exclusive (essence:withered_slave_knight)

    if (hasDD) {
        // Nhóm 2 (T5 Chuẩn): KHÔNG nether_star, 6 netherite + diamond_block + gold_block, gắn mythic_scroll
        event.shaped('epicfight_dd:iudex_gundyr_halberd', [
            'MDM',
            'MHM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            H: 'epicfight_dd:netherite_halberd'
        }).id('kubejs:craft_end_iudex_gundyr_halberd').stage('stage_craft_t5_iudex_gundyr_halberd');

        // epicfight_dd:sanguineus moved to First-Kill exclusive (epicfight_arachne:arachne)

        // Nhóm 1 (Siêu Đỉnh - AN 100%): 1 lõi boss (efn:deepdark_heart) + netherite_block + 2 diamond_block + gold_block
        event.shaped('epicfight_dd:athena', [
            'DHD',
            'GFG',
            ' B '
        ], {
            H: 'efn:deepdark_heart',
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            F: 'epicfight_dd:netherite_florett'
        }).id('kubejs:craft_end_athena');
    }

    // =================================================================
    // B. NHÓM T4 (Rank 9 - 10, dưới T5 1 bậc)
    // =================================================================
    if (hasDD) {
        // blood_knife: Recipe Stages chỉ hỗ trợ Crafting Table -> giữ đúng nguyên liệu ruby + netherite_knife + template
        event.shaped('epicfight_dd:blood_knife', [
            ' T ',
            'RKR',
            '   '
        ], {
            T: 'minecraft:netherite_upgrade_smithing_template',
            K: 'epicfight_dd:netherite_knife',
            R: 'epicfight_dd:ruby'
        }).id('kubejs:craft_end_blood_knife').stage('stage_craft_epicfight_dagger');

        event.shaped('epicfight_dd:needle', [
            ' E ',
            'MFM',
            '   '
        ], {
            E: 'minecraft:echo_shard',
            M: 'minecraft:netherite_ingot',
            F: 'epicfight_dd:diamond_florett'
        }).id('kubejs:craft_end_needle').stage('stage_craft_simplyswords_rapier');

        event.shaped('epicfight_dd:bronze_scythe', [
            ' G ',
            'MSM',
            ' G '
        ], {
            G: 'minecraft:gold_block',
            M: 'minecraft:netherite_ingot',
            S: 'epicfight_dd:diamond_sickle'
        }).id('kubejs:craft_end_bronze_scythe').stage('stage_craft_simplyswords_scythe');

        event.shaped('epicfight_dd:nightingale', [
            ' E ',
            'MLM',
            '   '
        ], {
            E: 'minecraft:echo_shard',
            M: 'minecraft:netherite_ingot',
            L: 'epicfight:diamond_longsword'
        }).id('kubejs:craft_end_nightingale').stage('stage_craft_epicfight_longsword');

        event.shaped('epicfight_dd:horus_fang', [
            ' G ',
            'MKM',
            ' G '
        ], {
            G: 'minecraft:gold_block',
            M: 'minecraft:netherite_ingot',
            K: 'epicfight_dd:diamond_knife'
        }).id('kubejs:craft_end_horus_fang').stage('stage_craft_epicfight_dagger');

        event.shaped('epicfight_dd:grimm', [
            ' E ',
            'MGM',
            '   '
        ], {
            E: 'minecraft:echo_shard',
            M: 'minecraft:netherite_ingot',
            G: 'epicfight:diamond_greatsword'
        }).id('kubejs:craft_end_grimm').stage('stage_craft_epicfight_greatsword');

        event.shaped('epicfight_dd:night_ritus_dagger', [
            ' O ',
            'MKM',
            ' O '
        ], {
            O: 'minecraft:crying_obsidian',
            M: 'minecraft:netherite_ingot',
            K: 'epicfight_dd:diamond_knife'
        }).id('kubejs:craft_end_night_ritus_dagger').stage('stage_craft_epicfight_dagger');

        event.shaped('epicfight_dd:crescendo', [
            ' E ',
            'MTM',
            '   '
        ], {
            E: 'minecraft:echo_shard',
            M: 'minecraft:netherite_ingot',
            T: 'epicfight:diamond_tachi'
        }).id('kubejs:craft_end_crescendo').stage('stage_craft_epicfight_tachi');
    }

    // essence:enlightened_staff moved to First-Kill exclusive (essence:enlightened_one)

    // =================================================================
    // C. NHÓM T3 (Rank 8 - AN=0%, dùng compressed_iron_ingot + diamond)
    // =================================================================
    if (hasDD) {
        event.shaped('epicfight_dd:amethyst_battlestaff', [
            ' A ',
            'ACA',
            ' B '
        ], {
            A: 'minecraft:amethyst_shard',
            C: 'kubejs:compressed_iron_ingot',
            B: 'epicfight_dd:iron_battlestaff'
        }).id('kubejs:craft_end_amethyst_battlestaff').stage('stage_craft_wom_staff');

        event.shaped('epicfight_dd:revenant', [
            ' BD',
            ' CD',
            'CS '
        ], {
            B: 'minecraft:bone',
            D: 'minecraft:diamond',
            C: 'kubejs:compressed_iron_ingot',
            S: 'minecraft:stick'
        }).id('kubejs:craft_end_revenant').stage('stage_craft_epicfight_greatsword');

        event.shaped('epicfight_dd:saber', [
            '  D',
            ' GD',
            'C  '
        ], {
            D: 'minecraft:diamond',
            G: 'minecraft:gold_ingot',
            C: 'kubejs:compressed_iron_ingot'
        }).id('kubejs:craft_end_saber').stage('stage_craft_simplyswords_cutlass');

        event.shaped('epicfight_dd:eclipse', [
            ' OD',
            ' CD',
            'CO '
        ], {
            O: 'minecraft:crying_obsidian',
            D: 'minecraft:diamond',
            C: 'kubejs:compressed_iron_ingot'
        }).id('kubejs:craft_end_eclipse').stage('stage_craft_epicfight_longsword');

        event.shaped('epicfight_dd:blood_ritus_dagger', [
            ' RD',
            ' CR',
            'C  '
        ], {
            R: 'minecraft:redstone',
            D: 'minecraft:diamond',
            C: 'kubejs:compressed_iron_ingot'
        }).id('kubejs:craft_end_blood_ritus_dagger').stage('stage_craft_epicfight_dagger');

        event.shaped('epicfight_dd:milady', [
            '  D',
            'CG ',
            'CS '
        ], {
            D: 'minecraft:diamond',
            G: 'minecraft:gold_ingot',
            C: 'kubejs:compressed_iron_ingot',
            S: 'minecraft:stick'
        }).id('kubejs:craft_end_milady').stage('stage_craft_epicfight_longsword');

        event.shaped('epicfight_dd:iron_fist', [
            'CL ',
            'CIC',
            ' C '
        ], {
            C: 'kubejs:compressed_iron_ingot',
            L: 'minecraft:leather',
            I: 'minecraft:iron_block'
        }).id('kubejs:craft_end_iron_fist').stage('stage_craft_wom_clawed_gauntlet');
    }
});
