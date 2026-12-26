ServerEvents.recipes(event => {
    if (!Platform.isLoaded('cdmoveset')) return;

    // Xóa công thức gốc của cdmoveset:great_tachi
    event.remove({ output: 'cdmoveset:great_tachi' });

    // Crimson Fang (Rank 5): 2 Vàng + 3 Sắt + 1 Que
    event.shaped('cdmoveset:great_tachi', [
        ' IG',
        ' IG',
        'SI '
    ], {
        G: 'minecraft:gold_ingot',
        I: 'minecraft:iron_ingot',
        S: 'minecraft:stick'
    })
    .id('kubejs:craft_cdmoveset_great_tachi')
    .stage('stage_craft_cdmoveset_crimson_fang');
});
