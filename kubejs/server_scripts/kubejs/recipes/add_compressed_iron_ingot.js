// server_scripts/kubejs/recipes/add_compressed_iron_ingot.js
// -----------------------------------------------------------------
// Công thức chế tạo Thỏi Sắt Nén: 9 Thỏi Sắt -> 1 Thỏi Sắt Nén
// Chuẩn kiến trúc: <root> / kubejs / recipes / add_*.js
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    // 9 Thỏi Sắt -> 1 Thỏi Sắt Nén
    event.shaped('kubejs:compressed_iron_ingot', [
        'III',
        'III',
        'III'
    ], {
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_compressed_iron_ingot');

    // 1 Thỏi Sắt Nén -> 9 Thỏi Sắt (Rã ngược)
    event.shapeless('9x minecraft:iron_ingot', [
        'kubejs:compressed_iron_ingot'
    ]).id('kubejs:uncraft_compressed_iron_ingot');
});
