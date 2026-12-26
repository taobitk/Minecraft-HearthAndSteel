ServerEvents.recipes(event => {
    if (!Platform.isLoaded('cdmoveset')) return;

    // Xóa toàn bộ công thức gốc kiếm cường hóa CDMoveset
    const enhancedOutputs = [
        'cdmoveset:s_wooden_sword',
        'cdmoveset:s_stone_sword',
        'cdmoveset:s_iron_sword',
        'cdmoveset:s_golden_sword',
        'cdmoveset:s_diamond_sword',
        'cdmoveset:s_netherite_sword'
    ];
    enhancedOutputs.forEach(out => event.remove({ output: out }));

    // Kiếm Gỗ Cường Hóa
    event.shaped('cdmoveset:s_wooden_sword', ['W', 'W', 'I'], {
        W: '#minecraft:planks', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_wooden_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Đá Cường Hóa
    event.shaped('cdmoveset:s_stone_sword', ['C', 'C', 'I'], {
        C: 'minecraft:cobblestone', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_stone_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Sắt Cường Hóa
    event.shaped('cdmoveset:s_iron_sword', ['F', 'F', 'I'], {
        F: 'minecraft:iron_ingot', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_iron_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Vàng Cường Hóa
    event.shaped('cdmoveset:s_golden_sword', ['G', 'G', 'I'], {
        G: 'minecraft:gold_ingot', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_golden_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Kim Cương Cường Hóa
    event.shaped('cdmoveset:s_diamond_sword', ['D', 'D', 'I'], {
        D: 'minecraft:diamond', I: 'minecraft:stick'
    }).id('kubejs:craft_cdmoveset_s_diamond_sword').stage('stage_craft_cdmoveset_enhanced_sword');

    // Kiếm Netherite Cường Hóa: Kiếm Kim Cương Cường Hóa + 1 Netherite Ingot
    event.shapeless('cdmoveset:s_netherite_sword', [
        'cdmoveset:s_diamond_sword',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_cdmoveset_s_netherite_sword').stage('stage_craft_cdmoveset_enhanced_sword');
});
