// server_scripts/epicfight_dd/recipes/add_epicfight_dd_common.js
// -----------------------------------------------------------------
// Cân bằng & khoá Stage cho toàn bộ vũ khí PHỔ THÔNG của EpicfightDawnDay
// - Gộp chung vào các stage_craft_* SẴN CÓ (+0 slot Gacha mới)
// - Giữ nguyên toàn bộ nhóm Endgame / Boss / Đặc biệt (blood_knife, milady,
//   athena, needle, epicfight_awaken, Essence) để user tự duyệt riêng.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight_dd')) return;

    const commonOutputs = [
        // 7 dòng chuẩn (36 món)
        'epicfight_dd:stone_knife', 'epicfight_dd:iron_knife', 'epicfight_dd:golden_knife', 'epicfight_dd:diamond_knife', 'epicfight_dd:netherite_knife',
        'epicfight_dd:stone_halberd', 'epicfight_dd:iron_halberd', 'epicfight_dd:golden_halberd', 'epicfight_dd:diamond_halberd', 'epicfight_dd:netherite_halberd',
        'epicfight_dd:wooden_battlestaff', 'epicfight_dd:stone_battlestaff', 'epicfight_dd:iron_battlestaff', 'epicfight_dd:golden_battlestaff', 'epicfight_dd:diamond_battlestaff', 'epicfight_dd:netherite_battlestaff',
        'epicfight_dd:stone_florett', 'epicfight_dd:iron_florett', 'epicfight_dd:golden_florett', 'epicfight_dd:diamond_florett', 'epicfight_dd:netherite_florett',
        'epicfight_dd:stone_messer', 'epicfight_dd:iron_messer', 'epicfight_dd:golden_messer', 'epicfight_dd:diamond_messer', 'epicfight_dd:netherite_messer',
        'epicfight_dd:stone_light_greatsword', 'epicfight_dd:iron_light_greatsword', 'epicfight_dd:golden_light_greatsword', 'epicfight_dd:diamond_light_greatsword', 'epicfight_dd:netherite_light_greatsword',
        'epicfight_dd:stone_sickle', 'epicfight_dd:iron_sickle', 'epicfight_dd:golden_sickle', 'epicfight_dd:diamond_sickle', 'epicfight_dd:netherite_sickle',
        // 12 món lẻ phổ thông có công thức
        'epicfight_dd:bat', 'epicfight_dd:nailbat',
        'epicfight_dd:poleblade', 'epicfight_dd:bonecutting_saw',
        'epicfight_dd:backhand_blade', 'epicfight_dd:gloria',
        'epicfight_dd:scythe', 'epicfight_dd:war_sickle',
        'epicfight_dd:rusty_axe', 'epicfight_dd:hookclaws',
        'epicfight_dd:vitreus', 'epicfight_dd:twinblade'
    ];
    commonOutputs.forEach(out => event.remove({ output: out }));

    // =================================================================
    // A. NHÓM RANK 1 - 5 (common_scroll + khởi đầu)
    // =================================================================

    // 0. Bat (khởi đầu, mở mặc định - giống Bokken / Glove)
    event.shaped('epicfight_dd:bat', [
        '  L',
        ' P ',
        'S  '
    ], { L: '#minecraft:logs', P: '#minecraft:planks', S: 'minecraft:stick' })
        .id('kubejs:craft_dd_bat');

    // 1. Knife (ghép stage_craft_epicfight_dagger)
    event.shaped('epicfight_dd:stone_knife', [' B', 'S '], { B: 'minecraft:cobblestone', S: 'minecraft:stick' }).id('kubejs:craft_dd_stone_knife').stage('stage_craft_epicfight_dagger');
    event.shaped('epicfight_dd:iron_knife', [' B', 'S '], { B: 'minecraft:iron_ingot', S: 'minecraft:stick' }).id('kubejs:craft_dd_iron_knife').stage('stage_craft_epicfight_dagger');
    event.shaped('epicfight_dd:golden_knife', [' B', 'S '], { B: 'minecraft:gold_ingot', S: 'minecraft:stick' }).id('kubejs:craft_dd_golden_knife').stage('stage_craft_epicfight_dagger');
    event.shaped('epicfight_dd:diamond_knife', [' B', 'S '], { B: 'minecraft:diamond', S: 'minecraft:stick' }).id('kubejs:craft_dd_diamond_knife').stage('stage_craft_epicfight_dagger');
    event.shapeless('epicfight_dd:netherite_knife', ['epicfight_dd:diamond_knife', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_knife').stage('stage_craft_epicfight_dagger');

    // 2. Bonecutting Saw (ghép stage_craft_epic_mobs_radiant_mace)
    event.shaped('epicfight_dd:bonecutting_saw', [
        ' PI',
        'GBG',
        ' S '
    ], {
        P: 'epicfight_dd:peridot',
        I: 'minecraft:iron_ingot',
        G: 'minecraft:gold_ingot',
        B: 'minecraft:blaze_rod',
        S: 'minecraft:stick'
    }).id('kubejs:craft_dd_bonecutting_saw').stage('stage_craft_epic_mobs_radiant_mace');

    // =================================================================
    // B. NHÓM RANK 6 - 8 (ancient_scroll) - chuẩn hoá Sắt Nén giống EF/WoM
    // =================================================================

    // 3. Halberd (ghép stage_craft_simplyswords_halberd)
    event.shaped('epicfight_dd:stone_halberd', [' BB', ' CB', 'S  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' }).id('kubejs:craft_dd_stone_halberd').stage('stage_craft_simplyswords_halberd');
    event.shaped('epicfight_dd:iron_halberd', [' BB', ' CB', 'S  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' }).id('kubejs:craft_dd_iron_halberd').stage('stage_craft_simplyswords_halberd');
    event.shaped('epicfight_dd:golden_halberd', [' BB', ' CB', 'S  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' }).id('kubejs:craft_dd_golden_halberd').stage('stage_craft_simplyswords_halberd');
    event.shaped('epicfight_dd:diamond_halberd', [' BB', ' CB', 'S  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' }).id('kubejs:craft_dd_diamond_halberd').stage('stage_craft_simplyswords_halberd');
    event.shapeless('epicfight_dd:netherite_halberd', ['epicfight_dd:diamond_halberd', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_halberd').stage('stage_craft_simplyswords_halberd');

    // 4. Battlestaff (ghép stage_craft_wom_staff)
    event.shaped('epicfight_dd:wooden_battlestaff', ['  P', ' S ', 'P  '], { P: '#minecraft:planks', S: 'minecraft:stick' }).id('kubejs:craft_dd_wooden_battlestaff').stage('stage_craft_wom_staff');
    event.shaped('epicfight_dd:stone_battlestaff', ['  B', ' S ', 'B  '], { B: 'minecraft:cobblestone', S: 'minecraft:stick' }).id('kubejs:craft_dd_stone_battlestaff').stage('stage_craft_wom_staff');
    event.shaped('epicfight_dd:iron_battlestaff', ['  B', ' C ', 'B  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_iron_battlestaff').stage('stage_craft_wom_staff');
    event.shaped('epicfight_dd:golden_battlestaff', ['  B', ' C ', 'B  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_golden_battlestaff').stage('stage_craft_wom_staff');
    event.shaped('epicfight_dd:diamond_battlestaff', ['  B', ' C ', 'B  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_diamond_battlestaff').stage('stage_craft_wom_staff');
    event.shapeless('epicfight_dd:netherite_battlestaff', ['epicfight_dd:diamond_battlestaff', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_battlestaff').stage('stage_craft_wom_staff');

    // 5. Messer (ghép stage_craft_simplyswords_cutlass - nâng từ Knife)
    event.shaped('epicfight_dd:stone_messer', ['  B', ' K ', 'S  '], { B: 'minecraft:cobblestone', K: 'epicfight_dd:stone_knife', S: 'minecraft:stick' }).id('kubejs:craft_dd_stone_messer').stage('stage_craft_simplyswords_cutlass');
    event.shaped('epicfight_dd:iron_messer', ['  B', ' K ', 'C  '], { B: 'minecraft:iron_ingot', K: 'epicfight_dd:iron_knife', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_iron_messer').stage('stage_craft_simplyswords_cutlass');
    event.shaped('epicfight_dd:golden_messer', ['  B', ' K ', 'C  '], { B: 'minecraft:gold_ingot', K: 'epicfight_dd:golden_knife', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_golden_messer').stage('stage_craft_simplyswords_cutlass');
    event.shaped('epicfight_dd:diamond_messer', ['  B', ' K ', 'C  '], { B: 'minecraft:diamond', K: 'epicfight_dd:diamond_knife', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_diamond_messer').stage('stage_craft_simplyswords_cutlass');
    event.shapeless('epicfight_dd:netherite_messer', ['epicfight_dd:diamond_messer', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_messer').stage('stage_craft_simplyswords_cutlass');

    // 6. Florett (ghép stage_craft_simplyswords_rapier - nâng từ Messer)
    event.shaped('epicfight_dd:stone_florett', ['  B', ' M ', 'S  '], { B: 'minecraft:cobblestone', M: 'epicfight_dd:stone_messer', S: 'minecraft:stick' }).id('kubejs:craft_dd_stone_florett').stage('stage_craft_simplyswords_rapier');
    event.shaped('epicfight_dd:iron_florett', ['  B', ' M ', 'C  '], { B: 'minecraft:iron_ingot', M: 'epicfight_dd:iron_messer', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_iron_florett').stage('stage_craft_simplyswords_rapier');
    event.shaped('epicfight_dd:golden_florett', ['  B', ' M ', 'C  '], { B: 'minecraft:gold_ingot', M: 'epicfight_dd:golden_messer', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_golden_florett').stage('stage_craft_simplyswords_rapier');
    event.shaped('epicfight_dd:diamond_florett', ['  B', ' M ', 'C  '], { B: 'minecraft:diamond', M: 'epicfight_dd:diamond_messer', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_diamond_florett').stage('stage_craft_simplyswords_rapier');
    event.shapeless('epicfight_dd:netherite_florett', ['epicfight_dd:diamond_florett', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_florett').stage('stage_craft_simplyswords_rapier');

    // 7. Light Greatsword (ghép stage_craft_epicfight_greatsword)
    event.shaped('epicfight_dd:stone_light_greatsword', [' BB', ' B ', 'C  '], { B: 'minecraft:cobblestone', C: 'minecraft:stick' }).id('kubejs:craft_dd_stone_light_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight_dd:iron_light_greatsword', [' BB', ' B ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_iron_light_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight_dd:golden_light_greatsword', [' BB', ' B ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_golden_light_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight_dd:diamond_light_greatsword', [' BB', ' B ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_diamond_light_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shapeless('epicfight_dd:netherite_light_greatsword', ['epicfight_dd:diamond_light_greatsword', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_light_greatsword').stage('stage_craft_epicfight_greatsword');

    // 8. Sickle (ghép stage_craft_simplyswords_scythe)
    event.shaped('epicfight_dd:stone_sickle', ['BB ', '  B', ' S '], { B: 'minecraft:cobblestone', S: 'minecraft:stick' }).id('kubejs:craft_dd_stone_sickle').stage('stage_craft_simplyswords_scythe');
    event.shaped('epicfight_dd:iron_sickle', ['BB ', '  B', ' C '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_iron_sickle').stage('stage_craft_simplyswords_scythe');
    event.shaped('epicfight_dd:golden_sickle', ['BB ', '  B', ' C '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_golden_sickle').stage('stage_craft_simplyswords_scythe');
    event.shaped('epicfight_dd:diamond_sickle', ['BB ', '  B', ' C '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_dd_diamond_sickle').stage('stage_craft_simplyswords_scythe');
    event.shapeless('epicfight_dd:netherite_sickle', ['epicfight_dd:diamond_sickle', 'minecraft:netherite_ingot']).id('kubejs:craft_dd_netherite_sickle').stage('stage_craft_simplyswords_scythe');

    // =================================================================
    // C. 11 MÓN LẺ PHỔ THÔNG CÒN LẠI (giữ bản sắc nguyên liệu gốc + khoá Stage)
    // =================================================================

    event.shaped('epicfight_dd:poleblade', ['  P', ' S ', 'P  '], { P: 'epicfight_dd:poleblade_blade_part', S: 'minecraft:stick' })
        .id('kubejs:craft_dd_poleblade').stage('stage_craft_epicfight_spear');

    event.shaped('epicfight_dd:backhand_blade', [' AI', ' I ', 'C  '], { A: 'epicfight_dd:amber', I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' })
        .id('kubejs:craft_dd_backhand_blade').stage('stage_craft_epicfight_dagger');

    event.shaped('epicfight_dd:nailbat', ['N N', 'NBN', ' I '], { N: 'epicfight_dd:nail', B: 'epicfight_dd:bat', I: 'minecraft:iron_block' })
        .id('kubejs:craft_dd_nailbat').stage('stage_craft_simplyswords_greathammer');

    event.shaped('epicfight_dd:rusty_axe', ['RR ', 'RIS', ' S '], { R: 'epicfight_dd:rusted_metal_plate', I: 'minecraft:iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_dd_rusty_axe').stage('stage_craft_simplyswords_greataxe');

    event.shaped('epicfight_dd:gloria', [' A ', 'AGA', ' A '], { A: 'epicfight_dd:amber', G: 'epicfight_dd:glorious_charm' })
        .id('kubejs:craft_dd_gloria').stage('stage_craft_epicfight_longsword');

    event.shaped('epicfight_dd:vitreus', [' RD', ' TD', ' S '], { R: 'epicfight_dd:ruby', T: 'epicfight_dd:tanzanite', D: 'minecraft:diamond', S: 'minecraft:stick' })
        .id('kubejs:craft_dd_vitreus').stage('stage_craft_epicfight_longsword');

    event.shaped('epicfight_dd:scythe', ['MM ', ' W ', ' W '], { M: 'epicfight_dd:metal_plate', W: 'epicfight_dd:wooden_battlestaff' })
        .id('kubejs:craft_dd_scythe').stage('stage_craft_simplyswords_scythe');

    event.shaped('epicfight_dd:war_sickle', ['DI ', ' DI', ' C '], { D: 'minecraft:diamond', I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' })
        .id('kubejs:craft_dd_war_sickle').stage('stage_craft_simplyswords_scythe');

    event.shaped('epicfight_dd:hookclaws', ['M M', 'MLM', '   '], { M: 'epicfight_dd:metal_plate', L: '#minecraft:logs' })
        .id('kubejs:craft_dd_hookclaws').stage('stage_craft_wom_clawed_gauntlet');

    event.shaped('epicfight_dd:twinblade', ['  M', ' C ', 'M  '], { M: 'epicfight_dd:metal_plate', C: 'kubejs:compressed_iron_ingot' })
        .id('kubejs:craft_dd_twinblade').stage('stage_craft_simplyswords_twinblade');
});
