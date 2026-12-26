// Tên file: kubejs/server_scripts/aquaculture/loot_tables/loot_override_fish_drops.js
// Mục đích: Mọi con cá (Vanilla + Aquaculture 2) bị giết trực tiếp (mọi nguyên nhân chết,
// không phải câu bằng cần) đều chỉ rơi duy nhất 1x minecraft:cod.
// KHÔNG đụng vào gameplay/fishing hay loot câu cá của Aquaculture 2 & Hands-On Fishing.
// Bỏ qua 3 loài rùa (arrau_turtle, box_turtle, starshell_turtle) và sứa (jellyfish).

LootJS.modifiers(event => {
    const FISH_ENTITIES = [
        // Vanilla (4)
        'minecraft:cod',
        'minecraft:salmon',
        'minecraft:pufferfish',
        'minecraft:tropical_fish',

        // Aquaculture 2 (28)
        'aquaculture:arapaima',
        'aquaculture:atlantic_cod',
        'aquaculture:atlantic_halibut',
        'aquaculture:atlantic_herring',
        'aquaculture:bayad',
        'aquaculture:blackfish',
        'aquaculture:bluegill',
        'aquaculture:boulti',
        'aquaculture:brown_shrooma',
        'aquaculture:brown_trout',
        'aquaculture:capitaine',
        'aquaculture:carp',
        'aquaculture:catfish',
        'aquaculture:gar',
        'aquaculture:minnow',
        'aquaculture:muskellunge',
        'aquaculture:pacific_halibut',
        'aquaculture:perch',
        'aquaculture:pink_salmon',
        'aquaculture:piranha',
        'aquaculture:pollock',
        'aquaculture:rainbow_trout',
        'aquaculture:red_grouper',
        'aquaculture:red_shrooma',
        'aquaculture:smallmouth_bass',
        'aquaculture:synodontis',
        'aquaculture:tambaqui',
        'aquaculture:tuna'
    ];

    for (let i = 0; i < FISH_ENTITIES.length; i++) {
        event.addEntityLootModifier(FISH_ENTITIES[i])
            .removeLoot(Ingredient.all)
            .addLoot('minecraft:cod');
    }
});
