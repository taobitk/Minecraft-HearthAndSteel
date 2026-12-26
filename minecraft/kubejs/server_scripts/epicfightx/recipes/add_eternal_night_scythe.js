ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfightx')) return;

    event.remove({ output: 'epicfightx:eternal_night_scythe' });

    // Eternal Night Scythe (Rank 6): 2 Gậy + 2 Kim Cương + 1 Sắt
    event.shaped('epicfightx:eternal_night_scythe', [
        'DDI',
        ' S ',
        ' S '
    ], {
        D: 'minecraft:diamond',
        I: 'minecraft:iron_ingot',
        S: 'minecraft:stick'
    }).id('kubejs:craft_epicfightx_eternal_night_scythe').stage('stage_craft_epicfightx_eternal_night_scythe');
});
