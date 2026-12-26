// startup_scripts/kubejs/items/reg_intermediate_materials.js
// -----------------------------------------------------------------
// Đăng ký các nguyên liệu trung gian độc quyền cho công thức
// Chuẩn kiến trúc KubeJS: <root> / kubejs / items / reg_*.js
// -----------------------------------------------------------------

StartupEvents.registry('item', event => {

    // Thỏi Sắt Nén (Nén từ 9 thỏi sắt thường)
    event.create('compressed_iron_ingot')
        .displayName('Thỏi Sắt Nén')
        .texture('kubejs:item/compressed_iron_ingot')
        .rarity('rare')
        .maxStackSize(64)
        .tooltip('§7Thỏi sắt có mật độ vật chất cực cao.')
        .tooltip('§b§oĐược rèn ép từ 9 thỏi sắt nguyên chất.');

    // Thỏi Vàng Nén (Nén từ 9 thỏi vàng thường)
    event.create('compressed_gold_ingot')
        .displayName('Thỏi Vàng Nén')
        .texture('kubejs:item/compressed_gold_ingot')
        .rarity('rare')
        .maxStackSize(64)
        .tooltip('§7Thỏi vàng có mật độ vật chất cực cao.')
        .tooltip('§e§oĐược rèn ép từ 9 thỏi vàng nguyên chất.');

    // Kim Cương Nén (Nén từ 9 viên kim cương thường)
    event.create('compressed_diamond')
        .displayName('Kim Cương Nén')
        .texture('kubejs:item/compressed_diamond')
        .rarity('epic')
        .maxStackSize(64)
        .tooltip('§7Tinh thể kim cương siêu đậm đặc.')
        .tooltip('§b§oĐược nén áp suất cao từ 9 viên kim cương tinh khiết.');

    // Thỏi Netherite Nén (Nén từ 9 thỏi Netherite thường)
    event.create('compressed_netherite_ingot')
        .displayName('Thỏi Netherite Nén')
        .texture('kubejs:item/compressed_netherite_ingot')
        .rarity('epic')
        .maxStackSize(64)
        .tooltip('§7Kim loại cổ đại có độ cứng và mật độ tuyệt đối.')
        .tooltip('§5§oĐược rèn ép từ 9 thỏi Netherite nguyên chất.');
});
