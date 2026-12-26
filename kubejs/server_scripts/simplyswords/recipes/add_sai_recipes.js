ServerEvents.recipes(event => {
    if (!Platform.isLoaded('simplyswords')) return;

    // Xóa toàn bộ công thức gốc của dòng Sai
    const saiOutputs = [
        'simplyswords:iron_sai',
        'simplyswords:diamond_sai',
        'simplyswords:netherite_sai'
    ];
    saiOutputs.forEach(out => event.remove({ output: out }));

    // Sai Sắt: 2 Sắt + 1 Que
    event.shaped('simplyswords:iron_sai', [' I ', ' I ', ' S '], {
        I: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_simplyswords_iron_sai').stage('stage_craft_simplyswords_sai');

    // Sai Kim Cương: 2 Kim Cương + 1 Que
    event.shaped('simplyswords:diamond_sai', [' D ', ' D ', ' S '], {
        D: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_simplyswords_diamond_sai').stage('stage_craft_simplyswords_sai');

    // Sai Netherite: 1 Sai Kim Cương + 1 Netherite Ingot
    event.shapeless('simplyswords:netherite_sai', [
        'simplyswords:diamond_sai', 'minecraft:netherite_ingot'
    ]).id('kubejs:craft_simplyswords_netherite_sai').stage('stage_craft_simplyswords_sai');
});
