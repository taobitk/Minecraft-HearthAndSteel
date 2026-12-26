// server_scripts/kubejs/recipes/add_compressed_materials.js
// -----------------------------------------------------------------
// Công thức chế tạo & rã ngược các nguyên liệu nén (Vàng, Kim Cương, Netherite)
// Chuẩn kiến trúc: <root> / kubejs / recipes / add_*.js
// -----------------------------------------------------------------

ServerEvents.recipes(event => {

    // ─── 1. THỎI VÀNG NÉN ───
    // 9 Thỏi Vàng -> 1 Thỏi Vàng Nén
    event.shaped('kubejs:compressed_gold_ingot', [
        'GGG',
        'GGG',
        'GGG'
    ], {
        G: 'minecraft:gold_ingot'
    }).id('kubejs:craft_compressed_gold_ingot');

    // 1 Thỏi Vàng Nén -> 9 Thỏi Vàng
    event.shapeless('9x minecraft:gold_ingot', [
        'kubejs:compressed_gold_ingot'
    ]).id('kubejs:uncraft_compressed_gold_ingot');


    // ─── 2. KIM CƯƠNG NÉN ───
    // 9 Kim Cương -> 1 Kim Cương Nén
    event.shaped('kubejs:compressed_diamond', [
        'DDD',
        'DDD',
        'DDD'
    ], {
        D: 'minecraft:diamond'
    }).id('kubejs:craft_compressed_diamond');

    // 1 Kim Cương Nén -> 9 Kim Cương
    event.shapeless('9x minecraft:diamond', [
        'kubejs:compressed_diamond'
    ]).id('kubejs:uncraft_compressed_diamond');


    // ─── 3. THỎI NETHERITE NÉN ───
    // 9 Thỏi Netherite -> 1 Thỏi Netherite Nén
    event.shaped('kubejs:compressed_netherite_ingot', [
        'NNN',
        'NNN',
        'NNN'
    ], {
        N: 'minecraft:netherite_ingot'
    }).id('kubejs:craft_compressed_netherite_ingot');

    // 1 Thỏi Netherite Nén -> 9 Thỏi Netherite
    event.shapeless('9x minecraft:netherite_ingot', [
        'kubejs:compressed_netherite_ingot'
    ]).id('kubejs:uncraft_compressed_netherite_ingot');

});
