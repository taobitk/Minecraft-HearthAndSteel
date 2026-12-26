// server_scripts/recipe_codex/recipes/add_recipe_codex.js
// -----------------------------------------------------------------
// Shapeless crafting recipe for the Recipe Codex book:
//   1 minecraft:book + 1 minecraft:wooden_sword -> recipe_codex:recipe_codex
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Item.exists('recipe_codex:recipe_codex')) return;
    event.shapeless('recipe_codex:recipe_codex', [
        'minecraft:book',
        'minecraft:wooden_sword'
    ]).id('kubejs:craft_recipe_codex');
});
