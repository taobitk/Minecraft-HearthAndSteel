ServerEvents.recipes(event => {
    // Xóa công thức kiếm gốc của Minecraft để thay thế bằng công thức gắn Stage
    const vanillaSwords = [
        'minecraft:wooden_sword',
        'minecraft:stone_sword',
        'minecraft:iron_sword',
        'minecraft:golden_sword',
        'minecraft:diamond_sword',
        'minecraft:netherite_sword'
    ];
    vanillaSwords.forEach(out => event.remove({ output: out }));

    // Kiếm Gỗ
    event.shaped('minecraft:wooden_sword', ['M', 'M', 'S'], {
        M: '#minecraft:planks', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_wooden_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Đá
    event.shaped('minecraft:stone_sword', ['M', 'M', 'S'], {
        M: 'minecraft:cobblestone', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_stone_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Sắt
    event.shaped('minecraft:iron_sword', ['M', 'M', 'S'], {
        M: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_iron_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Vàng
    event.shaped('minecraft:golden_sword', ['M', 'M', 'S'], {
        M: 'minecraft:gold_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_golden_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Kim Cương
    event.shaped('minecraft:diamond_sword', ['M', 'M', 'S'], {
        M: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_minecraft_diamond_sword').stage('stage_craft_minecraft_sword');

    // Kiếm Netherite: Kiếm Kim Cương + 1 Netherite Ingot
    event.shapeless('minecraft:netherite_sword', [
        'minecraft:diamond_sword',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_minecraft_netherite_sword').stage('stage_craft_minecraft_sword');
});
