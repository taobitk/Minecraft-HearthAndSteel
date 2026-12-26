ServerEvents.recipes(event => {
    if (!Platform.isLoaded('wom')) return;

    const womOutputs = [
        'wom:jabberwocky',
        'wom:iron_greataxe', 'wom:golden_greataxe', 'wom:diamond_greataxe', 'wom:netherite_greataxe',
        'wom:hollow_longsword',
        'wom:nova',
        'wom:orbit',
        'wom:wooden_staff', 'wom:stone_staff', 'wom:iron_staff', 'wom:golden_staff', 'wom:diamond_staff', 'wom:netherite_staff'
    ];
    womOutputs.forEach(out => event.remove({ output: out }));

    // 1. Clawed Gauntlet (Rank 10): 3 Sắt Nén + 1 Vàng
    event.shaped('wom:jabberwocky', [
        'C C',
        ' C ',
        ' G '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_jabberwocky').stage('stage_craft_wom_clawed_gauntlet');

    // 2. Greataxe (Rank 8 - Giữ nguyên công thức Rìu theo yêu cầu)
    event.shaped('wom:iron_greataxe', [' BB', 'SAB', 'S  '], { B: 'minecraft:iron_ingot', S: 'minecraft:stick', A: 'minecraft:iron_axe' }).id('kubejs:craft_wom_iron_greataxe').stage('stage_craft_wom_greataxe');
    event.shaped('wom:golden_greataxe', [' BB', 'SAB', 'S  '], { B: 'minecraft:gold_ingot', S: 'minecraft:stick', A: 'minecraft:golden_axe' }).id('kubejs:craft_wom_golden_greataxe').stage('stage_craft_wom_greataxe');
    event.shaped('wom:diamond_greataxe', [' BB', 'SAB', 'S  '], { B: 'minecraft:diamond', S: 'minecraft:stick', A: 'minecraft:diamond_axe' }).id('kubejs:craft_wom_diamond_greataxe').stage('stage_craft_wom_greataxe');
    event.shapeless('wom:netherite_greataxe', ['wom:diamond_greataxe', 'minecraft:netherite_ingot']).id('kubejs:craft_wom_netherite_greataxe').stage('stage_craft_wom_greataxe');

    // 3. Hollow Longsword (Rank 8): 2 Sắt + 1 Vàng
    event.shaped('wom:hollow_longsword', [
        ' I ',
        ' I ',
        ' G '
    ], {
        I: 'minecraft:iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_hollow_longsword').stage('stage_craft_wom_hollow_longsword');

    // 4. Nova (Rank 10): 2 Sắt Nén + 3 Vàng
    event.shaped('wom:nova', [
        ' G ',
        'CGC',
        ' G '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_nova').stage('stage_craft_wom_nova');

    // 5. Orbit (Rank 8): 2 Sắt Nén + 1 Vàng
    event.shaped('wom:orbit', [
        ' C ',
        ' G ',
        ' C '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_wom_orbit').stage('stage_craft_wom_orbit');

    // 6. Staff (Rank 8 - 6 bậc)
    event.shaped('wom:wooden_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:leather', S: 'minecraft:stick' }).id('kubejs:craft_wom_wooden_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:stone_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:cobblestone' }).id('kubejs:craft_wom_stone_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:iron_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:iron_ingot' }).id('kubejs:craft_wom_iron_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:golden_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:gold_ingot' }).id('kubejs:craft_wom_golden_staff').stage('stage_craft_wom_staff');
    event.shaped('wom:diamond_staff', ['  S', ' B ', 'S  '], { B: 'minecraft:stick', S: 'minecraft:diamond' }).id('kubejs:craft_wom_diamond_staff').stage('stage_craft_wom_staff');
    event.shapeless('wom:netherite_staff', ['wom:diamond_staff', 'minecraft:netherite_ingot']).id('kubejs:craft_wom_netherite_staff').stage('stage_craft_wom_staff');
});
