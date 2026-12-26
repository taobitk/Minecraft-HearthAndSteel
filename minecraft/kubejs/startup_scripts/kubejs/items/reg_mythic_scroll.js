// startup_scripts/kubejs/items/reg_mythic_scroll.js
// -----------------------------------------------------------------
// Đăng ký cuộn Gacha thứ 3: Cổ Thư Thần Binh (kubejs:mythic_scroll)
// Dành riêng cho công thức Nhóm 2 (T5 Chuẩn), tách biệt khỏi ancient_scroll (T4).
// -----------------------------------------------------------------

StartupEvents.registry('item', event => {
    event.create('mythic_scroll')
        .displayName('§6Cổ Thư Thần Binh')
        .texture('kubejs:item/ancient_scroll')
        .rarity('epic')
        .glow(true)
        .maxStackSize(16)
        .tooltip('§7Chuột phải để lĩnh hội ngẫu nhiên 1 công thức vũ khí §6Thần Binh (T5)§7.')
        .tooltip('§d§o✓ Rơi tại Hầm Ngục Bậc 5 (và 15% ở Bậc 4).')
        .tooltip('§a§o✓ Không bao giờ trùng lặp công thức đã học.');
});
