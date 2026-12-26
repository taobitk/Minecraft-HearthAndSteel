ServerEvents.recipes(event => {
    if (!Platform.isLoaded('prefab')) return;

    // Xóa toàn bộ công thức gốc của prefab swift blades
    const swiftOutputs = [
        'prefab:item_swift_blade_wood',
        'prefab:item_swift_blade_stone',
        'prefab:item_swift_blade_copper',
        'prefab:item_swift_blade_iron',
        'prefab:item_swift_blade_gold',
        'prefab:item_swift_blade_diamond',
        'prefab:item_swift_blade_netherite'
    ];
    swiftOutputs.forEach(out => event.remove({ output: out }));

    event.shaped('prefab:item_swift_blade_wood', ['  M', ' M ', 'S  '], {
        M: '#minecraft:planks', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_wood').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_stone', ['  M', ' M ', 'S  '], {
        M: 'minecraft:cobblestone', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_stone').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_copper', ['  M', ' M ', 'S  '], {
        M: 'minecraft:copper_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_copper').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_iron', ['  M', ' M ', 'S  '], {
        M: 'minecraft:iron_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_iron').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_gold', ['  M', ' M ', 'S  '], {
        M: 'minecraft:gold_ingot', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_gold').stage('stage_craft_prefab_swift_blade');

    event.shaped('prefab:item_swift_blade_diamond', ['  M', ' M ', 'S  '], {
        M: 'minecraft:diamond', S: 'minecraft:stick'
    }).id('kubejs:craft_prefab_item_swift_blade_diamond').stage('stage_craft_prefab_swift_blade');

    event.shapeless('prefab:item_swift_blade_netherite', [
        'prefab:item_swift_blade_diamond', 'minecraft:netherite_ingot'
    ]).id('kubejs:craft_prefab_item_swift_blade_netherite').stage('stage_craft_prefab_swift_blade');
});
