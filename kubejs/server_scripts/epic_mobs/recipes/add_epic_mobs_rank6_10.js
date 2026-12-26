ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epic_mobs')) return;

    event.remove({ output: 'epic_mobs:frost_edge' });
    event.remove({ output: 'epic_mobs:bronzebasher' });
    // epic_mobs:emerald_machete moved to per-player First-Kill exclusive (epic_mobs:phoenix_fight)

    // 1. Frost Edge (Rank 8): 1 Sắt Nén + 2 Sắt
    event.shaped('epic_mobs:frost_edge', [
        ' I ',
        ' C ',
        ' I '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_epic_mobs_frost_edge').stage('stage_craft_epic_mobs_frost_edge');

    // 2. Bronzebasher (Rank 8): 3 Sắt Nén + 2 Sắt
    event.shaped('epic_mobs:bronzebasher', [
        'CCC',
        ' I ',
        ' I '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_epic_mobs_bronzebasher').stage('stage_craft_epic_mobs_bronzebasher');

    // 3. Emerald Machete removed (exclusive First-Kill drop of epic_mobs:phoenix_fight)
});
