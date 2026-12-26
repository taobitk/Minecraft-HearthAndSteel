// FileName: kubejs/server_scripts/minecraft/recipes/materials/add_custom_ore_recipes.js
// Mục đích: Thêm công thức chế tạo bàn 3x3 đối xứng (Shaped Recipe) cho Đá Đỏ và Ngọc Lưu Ly x2

ServerEvents.recipes(event => {
    // 1. Chế tạo Đá Đỏ (2x): 4 Than ở 4 góc đối xứng, 1 Thịt Thối nằm chính giữa khung 3x3
    //  [C] [ ] [C]
    //  [ ] [F] [ ]
    //  [C] [ ] [C]
    event.shaped('2x minecraft:redstone', [
        'C C',
        ' F ',
        'C C'
    ], {
        C: 'minecraft:coal',
        F: 'minecraft:rotten_flesh'
    }).id('kubejs:craft/redstone_from_coal_rotten_flesh');

    // 2. Chế tạo Ngọc Lưu Ly (2x): 4 Than ở 4 góc đối xứng, 1 Xương nằm chính giữa khung 3x3
    //  [C] [ ] [C]
    //  [ ] [B] [ ]
    //  [C] [ ] [C]
    event.shaped('2x minecraft:lapis_lazuli', [
        'C C',
        ' B ',
        'C C'
    ], {
        C: 'minecraft:coal',
        B: 'minecraft:bone'
    }).id('kubejs:craft/lapis_lazuli_from_coal_bone');
});
