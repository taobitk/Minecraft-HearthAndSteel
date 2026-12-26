ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa toàn bộ công thức gốc của dao găm (tránh công thức chéo không khóa stage)
    const daggerOutputs = [
        'epicfight:wooden_dagger',
        'epicfight:stone_dagger',
        'epicfight:iron_dagger',
        'epicfight:golden_dagger',
        'epicfight:diamond_dagger',
        'epicfight:netherite_dagger'
    ];
    daggerOutputs.forEach(out => event.remove({ output: out }));

    // Gỗ
    event.shaped('epicfight:wooden_dagger', ['M', 'S'], {
        M: '#minecraft:planks', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_wooden_dagger').stage('stage_craft_epicfight_dagger');

    // Đá
    event.shaped('epicfight:stone_dagger', ['M', 'S'], {
        M: 'minecraft:cobblestone', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_stone_dagger').stage('stage_craft_epicfight_dagger');

    // Sắt
    event.shaped('epicfight:iron_dagger', ['M', 'S'], {
        M: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_iron_dagger').stage('stage_craft_epicfight_dagger');

    // Vàng
    event.shaped('epicfight:golden_dagger', ['M', 'S'], {
        M: 'minecraft:gold_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_golden_dagger').stage('stage_craft_epicfight_dagger');

    // Kim Cương
    event.shaped('epicfight:diamond_dagger', ['M', 'S'], {
        M: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_epicfight_diamond_dagger').stage('stage_craft_epicfight_dagger');

    // Netherite: Dagger Kim Cương + 1 Netherite Ingot
    event.shapeless('epicfight:netherite_dagger', [
        'epicfight:diamond_dagger',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_epicfight_netherite_dagger').stage('stage_craft_epicfight_dagger');
});
