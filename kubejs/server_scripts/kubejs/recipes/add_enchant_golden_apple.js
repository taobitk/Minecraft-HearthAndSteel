// server_scripts/kubejs/recipes/add_enchant_golden_apple.js
// -----------------------------------------------------------------
// Thêm công thức chế tạo Táo Vàng Phù Phép từ 8 Thỏi Vàng Nén + 1 Táo
// Chuẩn kiến trúc: <root> / kubejs / recipes / add_*.js
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    // Xóa công thức cũ của vật phẩm trước khi thêm công thức mới
    event.remove({ output: 'minecraft:enchanted_golden_apple' });

    // 8 Thỏi Vàng Nén + 1 Quả Táo -> 1 Táo Vàng Phù Phép
    event.shaped(
        Item.of('minecraft:enchanted_golden_apple'),
        [
            'GGG',
            'GAG',
            'GGG'
        ],
        {
            G: 'kubejs:compressed_gold_ingot',
            A: 'minecraft:apple'
        }
    ).id('kubejs:crafting/enchanted_golden_apple');
});
