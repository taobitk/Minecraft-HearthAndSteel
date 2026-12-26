ServerEvents.recipes(event => {
    if (!Platform.isLoaded('cdmoveset')) return;

    // Xóa công thức gốc để tránh trùng lặp
    const cdOutputs = [
        'cdmoveset:s_wooden_greatsword', 'cdmoveset:s_stone_greatsword', 'cdmoveset:s_iron_greatsword', 'cdmoveset:s_golden_greatsword', 'cdmoveset:s_diamond_greatsword', 'cdmoveset:s_netherite_greatsword',
        'cdmoveset:s_wooden_longsword', 'cdmoveset:s_stone_longsword', 'cdmoveset:s_iron_longsword', 'cdmoveset:s_golden_longsword', 'cdmoveset:s_diamond_longsword', 'cdmoveset:s_netherite_longsword',
        'cdmoveset:s_wooden_spear', 'cdmoveset:s_stone_spear', 'cdmoveset:s_iron_spear', 'cdmoveset:s_golden_spear', 'cdmoveset:s_diamond_spear', 'cdmoveset:s_netherite_spear',
        'cdmoveset:s_wooden_tachi', 'cdmoveset:s_stone_tachi', 'cdmoveset:s_iron_tachi', 'cdmoveset:s_golden_tachi', 'cdmoveset:s_diamond_tachi', 'cdmoveset:s_netherite_tachi'
    ];
    cdOutputs.forEach(out => event.remove({ output: out }));

    // 1. ENHANCED GREATSWORD (stage_craft_cdmoveset_enhanced_greatsword)
    event.shaped('cdmoveset:s_wooden_greatsword', [' WW', 'WWW', 'SW '], { W: '#minecraft:planks', S: 'minecraft:cobblestone' }).id('kubejs:craft_cdmoveset_s_wooden_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_stone_greatsword', [' WW', 'SWW', 'SS '], { W: 'minecraft:cobblestone', S: '#minecraft:planks' }).id('kubejs:craft_cdmoveset_s_stone_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_iron_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:iron_ingot', S: 'minecraft:iron_block' }).id('kubejs:craft_cdmoveset_s_iron_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_golden_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:gold_ingot', S: 'minecraft:iron_block' }).id('kubejs:craft_cdmoveset_s_golden_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shaped('cdmoveset:s_diamond_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:diamond', S: 'minecraft:iron_block' }).id('kubejs:craft_cdmoveset_s_diamond_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');
    event.shapeless('cdmoveset:s_netherite_greatsword', ['cdmoveset:s_diamond_greatsword', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_greatsword').stage('stage_craft_cdmoveset_enhanced_greatsword');

    // 2. ENHANCED LONGSWORD (stage_craft_cdmoveset_enhanced_longsword) - Đổi sang Sắt Nén
    event.shaped('cdmoveset:s_wooden_longsword', ['  B', 'BB ', 'CB '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_wooden_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_stone_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_stone_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_iron_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_iron_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_golden_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_golden_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shaped('cdmoveset:s_diamond_longsword', ['  B', 'BB ', 'CB '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_diamond_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');
    event.shapeless('cdmoveset:s_netherite_longsword', ['cdmoveset:s_diamond_longsword', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_longsword').stage('stage_craft_cdmoveset_enhanced_longsword');

    // 3. ENHANCED SPEAR (stage_craft_cdmoveset_enhanced_spear) - Đổi sang Sắt Nén
    event.shaped('cdmoveset:s_wooden_spear', [' DC', ' BD', 'B  '], { D: '#minecraft:planks', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_wooden_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_stone_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:cobblestone', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_stone_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_iron_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:iron_ingot', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_iron_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_golden_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:gold_ingot', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_golden_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shaped('cdmoveset:s_diamond_spear', [' DC', ' BD', 'B  '], { D: 'minecraft:diamond', B: 'minecraft:stick', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_diamond_spear').stage('stage_craft_cdmoveset_enhanced_spear');
    event.shapeless('cdmoveset:s_netherite_spear', ['cdmoveset:s_diamond_spear', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_spear').stage('stage_craft_cdmoveset_enhanced_spear');

    // 4. ENHANCED TACHI (stage_craft_cdmoveset_enhanced_tachi) - Đổi sang Sắt Nén
    event.shaped('cdmoveset:s_wooden_tachi', [' BB', 'BB ', 'C  '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_wooden_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_stone_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_stone_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_iron_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_iron_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_golden_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_golden_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shaped('cdmoveset:s_diamond_tachi', [' BB', 'BB ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_cdmoveset_s_diamond_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
    event.shapeless('cdmoveset:s_netherite_tachi', ['cdmoveset:s_diamond_tachi', 'minecraft:netherite_ingot']).id('kubejs:craft_cdmoveset_s_netherite_tachi').stage('stage_craft_cdmoveset_enhanced_tachi');
});
