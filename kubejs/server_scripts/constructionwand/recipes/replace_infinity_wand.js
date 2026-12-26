// server_scripts/constructionwand/recipes/replace_infinity_wand.js
// Replaces constructionwand:infinity_wand recipe with 2 sticks + 1 netherite_ingot.

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('constructionwand')) return;
    event.remove({ id: 'constructionwand:infinity_wand' });
    event.shaped('constructionwand:infinity_wand', [
        '  X',
        ' # ',
        '#  '
    ], {
        X: 'minecraft:netherite_ingot',
        '#': 'minecraft:stick'
    }).id('kubejs:craft_infinity_wand');
});
