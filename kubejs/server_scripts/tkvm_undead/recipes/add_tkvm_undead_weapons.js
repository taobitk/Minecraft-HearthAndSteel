// server_scripts/tkvm_undead/recipes/add_tkvm_undead_weapons.js
// -----------------------------------------------------------------
// Thêm công thức & gắn Stage (dùng lại stage sẵn có, +0 slot Gacha mới)
// cho 8 vũ khí của tkvm_undead (đồ bền 250, DPS 7.20 - 9.60).
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('tkvm_undead')) return;

    // 1. Iron Morningstar (Rank 5 - mace cơ bản)
    event.shaped('tkvm_undead:iron_morningstar', [
        ' I ',
        'ISI',
        ' S '
    ], { I: 'minecraft:iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_tkvm_iron_morningstar')
        .stage('stage_craft_epic_mobs_radiant_mace');

    // 2. Iron Rapier (Rank 5 - xuyên giáp 50%, thêm 1 Sắt Nén)
    event.shaped('tkvm_undead:iron_rapier', [
        '  I',
        ' I ',
        'C  '
    ], { I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot' })
        .id('kubejs:craft_tkvm_iron_rapier')
        .stage('stage_craft_simplyswords_rapier');

    // 3. Reaper Scythe (Rank 5 - lưỡi hái undead, dùng Sắt + Xương)
    event.shaped('tkvm_undead:reaper_scythe', [
        'II ',
        ' BI',
        ' B '
    ], { I: 'minecraft:iron_ingot', B: 'minecraft:bone' })
        .id('kubejs:craft_tkvm_reaper_scythe')
        .stage('stage_craft_simplyswords_scythe');

    // 4. Iron Longsword (Rank 6)
    event.shaped('tkvm_undead:iron_longsword', [
        '  I',
        'CI ',
        'S  '
    ], { I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_tkvm_iron_longsword')
        .stage('stage_craft_epicfight_longsword');

    // 5. Iron Zweihander (Rank 6 - đại kiếm đánh lan ms=6)
    event.shaped('tkvm_undead:iron_zweihander', [
        ' II',
        'CII',
        'S  '
    ], { I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_tkvm_iron_zweihander')
        .stage('stage_craft_epicfight_greatsword');

    // 6. Iron Eveningstar (Rank 6 - xuyên giáp 50%)
    event.shaped('tkvm_undead:iron_eveningstar', [
        ' C ',
        'ICI',
        ' S '
    ], { I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_tkvm_iron_eveningstar')
        .stage('stage_craft_simplyswords_greathammer');

    // 7. Iron Godendag (Rank 6 - xuyên giáp 50%)
    event.shaped('tkvm_undead:iron_godendag', [
        ' I ',
        ' C ',
        'S  '
    ], { I: 'minecraft:iron_ingot', C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_tkvm_iron_godendag')
        .stage('stage_craft_simplyswords_greathammer');

    // 8. Iron Maul (Rank 6 - xuyên giáp 50%)
    event.shaped('tkvm_undead:iron_maul', [
        'CCC',
        ' S ',
        ' S '
    ], { C: 'kubejs:compressed_iron_ingot', S: 'minecraft:stick' })
        .id('kubejs:craft_tkvm_iron_maul')
        .stage('stage_craft_simplyswords_greathammer');
});
