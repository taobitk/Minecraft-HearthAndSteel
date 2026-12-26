ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epic_mobs')) return;

    // Xóa công thức gốc (nếu có)
    event.remove({ output: 'epic_mobs:radiant_mace' });

    // Radiant Mace (Rank 5): 1 Sắt Nén + 2 Que Gậy
    event.shaped('epic_mobs:radiant_mace', [
        ' C ',
        ' S ',
        ' S '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        S: 'minecraft:stick'
    })
        .id('kubejs:craft_epic_mobs_radiant_mace')
        .stage('stage_craft_epic_mobs_radiant_mace');
});
