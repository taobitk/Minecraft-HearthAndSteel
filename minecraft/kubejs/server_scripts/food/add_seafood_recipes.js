// server_scripts/food/add_seafood_recipes.js
// -----------------------------------------------------------------
// Adds Farmer's Delight Cooking Pot recipes for all 7 boss-tier Seafood Dishes
// in food_overhaul_mod, pairing Aquaculture 2 mid/rare/turtle fish with FD crops.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('food_overhaul') || !Platform.isLoaded('farmersdelight') || !Platform.isLoaded('aquaculture')) return;

    function cookPot(id, ingredients, outId, time) {
        if (!Item.exists(outId)) return;
        event.custom({
            type: 'farmersdelight:cooking',
            cookingtime: time || 200,
            experience: 2.0,
            recipe_book_tab: 'meals',
            ingredients: ingredients,
            result: { item: outId }
        }).id(id);
    }

    const MID_FISH = [
        'aquaculture:brown_trout', 'aquaculture:rainbow_trout',
        'aquaculture:red_grouper', 'aquaculture:smallmouth_bass',
        'aquaculture:gar', 'aquaculture:piranha',
        'aquaculture:tambaqui', 'aquaculture:boulti',
        'aquaculture:bayad', 'aquaculture:pink_salmon'
    ];

    const RARE_POWER_FISH = [
        'aquaculture:arapaima', 'aquaculture:tuna', 'aquaculture:muskellunge'
    ];

    const RARE_TANK_FISH = [
        'aquaculture:atlantic_halibut', 'aquaculture:pacific_halibut', 'aquaculture:capitaine'
    ];

    const RARE_TURTLE = [
        'aquaculture:box_turtle', 'aquaculture:arrau_turtle'
    ];

    // 1. Hai San Thao Moc (Mid fish)
    cookPot('kubejs:cook_seafood_herb_platter', [
        MID_FISH.map(f => ({ item: f })),
        { tag: 'forge:crops/onion' },
        { tag: 'forge:crops/cabbage' }
    ], 'food_overhaul:seafood_herb_platter', 200);

    // 2. Lau Hai San Cay (Mid fish)
    cookPot('kubejs:cook_spicy_seafood_pot', [
        MID_FISH.map(f => ({ item: f })),
        { item: 'farmersdelight:tomato_sauce' },
        { tag: 'forge:crops/cabbage' },
        { tag: 'forge:crops/onion' }
    ], 'food_overhaul:spicy_seafood_pot', 240);

    // 3. Thinh Soan Bien Sau - Cong (Arapaima / Tuna / Muskellunge)
    cookPot('kubejs:cook_abyssal_power_feast', [
        RARE_POWER_FISH.map(f => ({ item: f })),
        { item: 'farmersdelight:cooked_rice' },
        { tag: 'forge:crops/cabbage' },
        { tag: 'forge:crops/onion' }
    ], 'food_overhaul:abyssal_power_feast', 260);

    // 4. Phi-le Thiet Giap - Thu (Halibut / Capitaine)
    cookPot('kubejs:cook_bastion_halibut_fillet', [
        RARE_TANK_FISH.map(f => ({ item: f })),
        { item: 'farmersdelight:tomato_sauce' },
        { tag: 'forge:crops/onion' },
        { item: 'minecraft:carrot' }
    ], 'food_overhaul:bastion_halibut_fillet', 260);

    // 5. Canh Truong Sinh - Hoi (Catfish)
    cookPot('kubejs:cook_catfish_vital_broth', [
        { item: 'aquaculture:catfish' },
        { item: 'farmersdelight:bone_broth' },
        { tag: 'forge:crops/onion' },
        { item: 'minecraft:carrot' }
    ], 'food_overhaul:catfish_vital_broth', 260);

    // 6. Sup Mai Rua Co Dai (Box / Arrau Turtle)
    cookPot('kubejs:cook_turtle_bastion_stew', [
        RARE_TURTLE.map(f => ({ item: f })),
        { item: 'farmersdelight:bone_broth' },
        { tag: 'forge:crops/cabbage' },
        { item: 'minecraft:brown_mushroom' }
    ], 'food_overhaul:turtle_bastion_stew', 280);

    // 7. Ngu Thien Than Rua Sao (Starshell Turtle - Final Boss 5 buffs!)
    cookPot('kubejs:cook_starshell_royal_feast', [
        { item: 'aquaculture:starshell_turtle' },
        { item: 'farmersdelight:tomato_sauce' },
        { item: 'farmersdelight:cooked_rice' },
        { tag: 'forge:crops/cabbage' },
        { tag: 'forge:crops/onion' }
    ], 'food_overhaul:starshell_royal_feast', 300);

    console.info('[FoodOverhaul] Registered 7 Farmer\'s Delight Cooking Pot recipes for Boss Seafood Dishes.');
});
