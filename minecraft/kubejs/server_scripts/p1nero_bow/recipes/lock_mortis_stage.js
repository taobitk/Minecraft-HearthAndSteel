// server_scripts/p1nero_bow/recipes/lock_mortis_stage.js
// Keeps the exact original crafting recipe (2 netherite_ingot + 1 bow)
// while locking p1nero_bow:mortis behind T4 Ancient Scroll stage.

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('p1nero_bow') || !Item.exists('p1nero_bow:mortis')) return;
    event.remove({ id: 'p1nero_bow:mortis_bow' });
    event.shaped('p1nero_bow:mortis', [
        '  #',
        ' X ',
        '#  '
    ], {
        '#': 'minecraft:netherite_ingot',
        'X': 'minecraft:bow'
    }).id('kubejs:craft_p1nero_mortis').stage('stage_craft_p1nero_mortis');
});
