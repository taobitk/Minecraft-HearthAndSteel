ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    const efOutputs = [
        'epicfight:wooden_greatsword', 'epicfight:stone_greatsword', 'epicfight:iron_greatsword', 'epicfight:golden_greatsword', 'epicfight:diamond_greatsword', 'epicfight:netherite_greatsword',
        'epicfight:wooden_longsword', 'epicfight:stone_longsword', 'epicfight:iron_longsword', 'epicfight:golden_longsword', 'epicfight:diamond_longsword', 'epicfight:netherite_longsword',
        'epicfight:wooden_spear', 'epicfight:stone_spear', 'epicfight:iron_spear', 'epicfight:golden_spear', 'epicfight:diamond_spear', 'epicfight:netherite_spear',
        'epicfight:wooden_tachi', 'epicfight:stone_tachi', 'epicfight:iron_tachi', 'epicfight:golden_tachi', 'epicfight:diamond_tachi', 'epicfight:netherite_tachi'
    ];
    efOutputs.forEach(out => event.remove({ output: out }));

    // 1. GREATSWORD (stage_craft_epicfight_greatsword)
    event.shaped('epicfight:wooden_greatsword', [' SS', 'SSS', 'SS '], { S: '#minecraft:planks' }).id('kubejs:craft_epicfight_wooden_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:stone_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:cobblestone', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_stone_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:iron_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:iron_ingot', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_iron_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:golden_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:gold_ingot', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_golden_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shaped('epicfight:diamond_greatsword', [' BB', 'BBB', 'SB '], { B: 'minecraft:diamond', S: '#minecraft:planks' }).id('kubejs:craft_epicfight_diamond_greatsword').stage('stage_craft_epicfight_greatsword');
    event.shapeless('epicfight:netherite_greatsword', ['epicfight:diamond_greatsword', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_greatsword').stage('stage_craft_epicfight_greatsword');

    // 2. LONGSWORD (stage_craft_epicfight_longsword) - Đổi kiếm vanilla thành Sắt Nén
    event.shaped('epicfight:wooden_longsword', ['  B', ' B ', 'C  '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_wooden_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:stone_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_stone_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:iron_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_iron_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:golden_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_golden_longsword').stage('stage_craft_epicfight_longsword');
    event.shaped('epicfight:diamond_longsword', ['  B', ' B ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_diamond_longsword').stage('stage_craft_epicfight_longsword');
    event.shapeless('epicfight:netherite_longsword', ['epicfight:diamond_longsword', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_longsword').stage('stage_craft_epicfight_longsword');

    // 3. SPEAR (stage_craft_epicfight_spear) - Đổi kiếm vanilla thành Sắt Nén
    event.shaped('epicfight:wooden_spear', ['  B', ' S ', 'S  '], { B: '#minecraft:planks', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_wooden_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:stone_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:cobblestone', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_stone_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:iron_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:iron_ingot', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_iron_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:golden_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:gold_ingot', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_golden_spear').stage('stage_craft_epicfight_spear');
    event.shaped('epicfight:diamond_spear', ['  B', ' S ', 'S  '], { B: 'minecraft:diamond', S: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_diamond_spear').stage('stage_craft_epicfight_spear');
    event.shapeless('epicfight:netherite_spear', ['epicfight:diamond_spear', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_spear').stage('stage_craft_epicfight_spear');

    // 4. TACHI (stage_craft_epicfight_tachi) - Đổi kiếm vanilla thành Sắt Nén
    event.shaped('epicfight:wooden_tachi', [' B ', ' B ', 'C  '], { B: '#minecraft:planks', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_wooden_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:stone_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:cobblestone', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_stone_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:iron_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_iron_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:golden_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:gold_ingot', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_golden_tachi').stage('stage_craft_epicfight_tachi');
    event.shaped('epicfight:diamond_tachi', [' B ', ' B ', 'C  '], { B: 'minecraft:diamond', C: 'kubejs:compressed_iron_ingot' }).id('kubejs:craft_epicfight_diamond_tachi').stage('stage_craft_epicfight_tachi');
    event.shapeless('epicfight:netherite_tachi', ['epicfight:diamond_tachi', 'minecraft:netherite_ingot']).id('kubejs:craft_epicfight_netherite_tachi').stage('stage_craft_epicfight_tachi');
});
