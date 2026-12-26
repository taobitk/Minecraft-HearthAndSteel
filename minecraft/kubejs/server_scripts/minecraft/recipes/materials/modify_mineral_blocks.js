// server_scripts/minecraft/recipes/materials/modify_mineral_blocks.js
// -----------------------------------------------------------------
// Cân bằng lại công thức Khối Khoáng Sản (Sắt, Vàng, Kim Cương, Netherite):
// 1 Khối = 1 Thỏi + 8 Đá (Đá cuội / Đá mịn)
// 1 Khối = 1 Thỏi (Rã ngược chống exploit)
// -----------------------------------------------------------------

ServerEvents.recipes(event => {

    // ─── 1. XÓA BỎ CÔNG THỨC GỐC ───
    const vanillaRecipesToRemove = [
        'minecraft:iron_block',
        'minecraft:iron_ingot_from_iron_block',
        'minecraft:gold_block',
        'minecraft:gold_ingot_from_gold_block',
        'minecraft:diamond_block',
        'minecraft:diamond_from_diamond_block',
        'minecraft:netherite_block',
        'minecraft:netherite_ingot_from_netherite_block'
    ];

    vanillaRecipesToRemove.forEach(recipeId => {
        event.remove({ id: recipeId });
    });

    // Nguyên liệu đá: Chấp nhận cả Đá cuội lẫn Đá mịn
    const stoneIngredient = ['#forge:cobblestone', '#forge:stone', 'minecraft:cobblestone', 'minecraft:stone'];

    // ─── 2. KHỐI SẮT (IRON BLOCK) ───
    // 1 Thỏi Sắt + 8 Đá -> 1 Khối Sắt
    event.shaped('minecraft:iron_block', [
        'SSS',
        'SIS',
        'SSS'
    ], {
        S: stoneIngredient,
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_iron_block_from_stone');

    // 1 Khối Sắt -> 1 Thỏi Sắt
    event.shapeless('minecraft:iron_ingot', [
        'minecraft:iron_block'
    ]).id('kubejs:uncraft_iron_block_to_ingot');


    // ─── 3. KHỐI VÀNG (GOLD BLOCK) ───
    // 1 Thỏi Vàng + 8 Đá -> 1 Khối Vàng
    event.shaped('minecraft:gold_block', [
        'SSS',
        'SGS',
        'SSS'
    ], {
        S: stoneIngredient,
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_gold_block_from_stone');

    // 1 Khối Vàng -> 1 Thỏi Vàng
    event.shapeless('minecraft:gold_ingot', [
        'minecraft:gold_block'
    ]).id('kubejs:uncraft_gold_block_to_ingot');


    // ─── 4. KHỐI KIM CƯƠNG (DIAMOND BLOCK) ───
    // 1 Kim Cương + 8 Đá -> 1 Khối Kim Cương
    event.shaped('minecraft:diamond_block', [
        'SSS',
        'SDS',
        'SSS'
    ], {
        S: stoneIngredient,
        D: 'minecraft:diamond'
    }).id('kubejs:craft_diamond_block_from_stone');

    // 1 Khối Kim Cương -> 1 Kim Cương
    event.shapeless('minecraft:diamond', [
        'minecraft:diamond_block'
    ]).id('kubejs:uncraft_diamond_block_to_diamond');


    // ─── 5. KHỐI NETHERITE (NETHERITE BLOCK) ───
    // 1 Thỏi Netherite + 8 Đá -> 1 Khối Netherite
    event.shaped('minecraft:netherite_block', [
        'SSS',
        'SNS',
        'SSS'
    ], {
        S: stoneIngredient,
        N: 'minecraft:netherite_ingot'
    }).id('kubejs:craft_netherite_block_from_stone');

    // 1 Khối Netherite -> 1 Thỏi Netherite
    event.shapeless('minecraft:netherite_ingot', [
        'minecraft:netherite_block'
    ]).id('kubejs:uncraft_netherite_block_to_ingot');

});
