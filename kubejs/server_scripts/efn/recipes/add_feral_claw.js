ServerEvents.recipes(event => {
    if (!Platform.isLoaded('efn')) return;

    event.remove({ output: 'efn:nf_claw' });

    // Feral Claw (Rank 10): 1 Sắt Nén + 3 Kim Cương + 1 Vàng
    event.shaped('efn:nf_claw', [
        'DDD',
        ' G ',
        ' C '
    ], {
        D: 'minecraft:diamond',
        G: 'minecraft:gold_ingot',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_efn_nf_claw').stage('stage_craft_efn_feral_claw');
});
