// startup_scripts/kubejs/items/reg_weapon_scrolls.js
// -----------------------------------------------------------------
// Đăng ký 2 vật phẩm Gacha Công Thức Vũ Khí (Recipe Stages)
// Chuẩn kiến trúc KubeJS: <root> / kubejs / items / reg_*.js
// -----------------------------------------------------------------

StartupEvents.registry('item', event => {

    // 1. MÓN 1: Bí Kíp Thợ Rèn (Sơ Cấp - Rank 1 đến Rank 5)
    event.create('common_scroll')
        .displayName('Bí Kíp Thợ Rèn')
        .texture('kubejs:item/common_scroll')
        .rarity('uncommon')
        .maxStackSize(64)
        .tooltip('§7Chuột phải để lĩnh hội ngẫu nhiên 1 công thức vũ khí cơ bản.')
        .tooltip('§a§o✓ Không bao giờ trùng lặp công thức đã học.');

    // 2. MÓN 2: Cổ Thư Rèn Đúc (Cổ Đại - Rank 6 đến Rank 10)
    event.create('ancient_scroll')
        .displayName('Cổ Thư Rèn Đúc')
        .texture('kubejs:item/ancient_scroll')
        .rarity('epic')
        .glow(true)
        .maxStackSize(16)
        .tooltip('§7Chuột phải để lĩnh hội ngẫu nhiên 1 công thức vũ khí cao cấp.')
        .tooltip('§d§o✓ Chứa đựng bí thuật rèn đúc vũ khí cao cấp!')
        .tooltip('§a§o✓ Không bao giờ trùng lặp công thức đã học.');

});
