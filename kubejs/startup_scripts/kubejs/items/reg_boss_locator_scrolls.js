// startup_scripts/kubejs/items/reg_boss_locator_scrolls.js
// Registers 2 separate boss structure locator scrolls:
//   - kubejs:epic_boss_locator_scroll (T4: epic_mobs + essence)
//   - kubejs:legend_boss_locator_scroll (T5: efnbossesvjakr)

StartupEvents.registry('item', event => {
    event.create('epic_boss_locator_scroll')
        .displayName('Cuộn Dẫn Đường Boss Sử Thi')
        .texture('kubejs:item/structure_locator_scroll')
        .rarity('epic')
        .glow(true)
        .maxStackSize(64)
        .tooltip('§7Chuột phải (ở Overworld) để tìm ngẫu nhiên 1 công trình §6Boss Epic Mobs / Essence§7.')
        .tooltip('§a§o✓ Không lặp lại vị trí (X, Z) trên toàn server.')
        .tooltip('§e§oChưa dùng: xếp chồng được | Đã dùng: ghi tọa độ cố định.');

    event.create('legend_boss_locator_scroll')
        .displayName('Cuộn Dẫn Đường Boss Huyền Thoại')
        .texture('kubejs:item/structure_locator_scroll')
        .rarity('epic')
        .glow(true)
        .maxStackSize(64)
        .tooltip('§7Chuột phải (ở Overworld) để tìm ngẫu nhiên 1 công trình §dBoss EFN Huyền Thoại§7.')
        .tooltip('§a§o✓ Không lặp lại vị trí (X, Z) trên toàn server.')
        .tooltip('§e§oChưa dùng: xếp chồng được | Đã dùng: ghi tọa độ cố định.');
});
