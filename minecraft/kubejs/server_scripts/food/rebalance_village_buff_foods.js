// server_scripts/food/rebalance_village_buff_foods.js
// Gates OP village-craftable combat buff foods behind Cooking Pot + gold/honey ingredients.

ServerEvents.recipes(event => {
    const removeIds = [
        'farmersdelight:beef_stew',
        'farmersdelight:chicken_soup',
        'minecraft:rabbit_stew',
        'farmersdelight:roast_chicken_block',
        'farmersdelight:shepherds_pie_block',
        'farmersdelight:stuffed_pumpkin_block'
    ];
    removeIds.forEach(id => event.remove({ output: id }));

    function cookPot(recipeId, ingredients, outId, containerItem, time) {
        let recipe = {
            type: 'farmersdelight:cooking',
            cookingtime: time || 200,
            experience: 1.0,
            recipe_book_tab: 'meals',
            ingredients: ingredients,
            result: { item: outId }
        };
        if (containerItem) {
            recipe.container = { item: containerItem };
        }
        event.custom(recipe).id(recipeId);
    }

    // Beef Stew: requires Gold Ingot
    cookPot('kubejs:food/beef_stew_gold', [
        { tag: 'forge:raw_beef' },
        { tag: 'forge:crops/carrot' },
        { tag: 'forge:crops/potato' },
        { item: 'minecraft:gold_ingot' }
    ], 'farmersdelight:beef_stew', null, 200);

    // Chicken Soup: requires Gold Nugget
    cookPot('kubejs:food/chicken_soup_gold', [
        { tag: 'forge:raw_chicken' },
        { tag: 'forge:crops/carrot' },
        { tag: 'forge:salad_ingredients' },
        { tag: 'forge:vegetables' },
        { item: 'minecraft:gold_nugget' }
    ], 'farmersdelight:chicken_soup', null, 200);

    // Rabbit Stew (gives Resistance I): requires Gold Ingot
    event.shapeless('minecraft:rabbit_stew', [
        'minecraft:cooked_rabbit',
        'minecraft:carrot',
        'minecraft:baked_potato',
        '#forge:mushrooms',
        'minecraft:bowl',
        'minecraft:gold_ingot'
    ]).id('kubejs:food/rabbit_stew_gold');

    // Roast Chicken Feast: moved from crafting table -> Cooking Pot + Honey Bottle
    cookPot('kubejs:food/roast_chicken_block_honey', [
        { item: 'minecraft:cooked_chicken' },
        { tag: 'forge:crops/carrot' },
        { item: 'minecraft:baked_potato' },
        { item: 'minecraft:bread' },
        { tag: 'forge:crops/onion' },
        { item: 'minecraft:honey_bottle' }
    ], 'farmersdelight:roast_chicken_block', 'minecraft:bowl', 300);

    // Shepherd's Pie Feast: moved from crafting table -> Cooking Pot + Gold Ingot
    cookPot('kubejs:food/shepherds_pie_block_gold', [
        { tag: 'forge:cooked_mutton' },
        { tag: 'forge:cooked_mutton' },
        { item: 'minecraft:baked_potato' },
        { tag: 'forge:crops/onion' },
        { tag: 'forge:milk' },
        { item: 'minecraft:gold_ingot' }
    ], 'farmersdelight:shepherds_pie_block', 'minecraft:bowl', 300);

    // Stuffed Pumpkin Feast: replaces generic vegetable slot with Gold Ingot
    cookPot('kubejs:food/stuffed_pumpkin_block_gold', [
        { tag: 'forge:crops/rice' },
        { tag: 'forge:crops/onion' },
        { item: 'minecraft:brown_mushroom' },
        { tag: 'forge:crops/potato' },
        { tag: 'forge:berries' },
        { item: 'minecraft:gold_ingot' }
    ], 'farmersdelight:stuffed_pumpkin_block', 'minecraft:pumpkin', 300);
});
