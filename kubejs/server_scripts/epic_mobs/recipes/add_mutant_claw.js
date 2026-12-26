ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epic_mobs')) return;

    // Xóa công thức gốc (nếu có)
    event.remove({ output: 'epic_mobs:mutant_claw' });

    // Mutant Claw (Rank 5): 2 Xương + 1 Kim Cương + 1 Khối Than
    event.shaped('epic_mobs:mutant_claw', [
        'B B',
        ' D ',
        ' C '
    ], {
        B: 'minecraft:bone',
        D: 'minecraft:diamond',
        C: 'minecraft:coal_block'
    })
    .id('kubejs:craft_epic_mobs_mutant_claw')
    .stage('stage_craft_epic_mobs_mutant_claw');
});
