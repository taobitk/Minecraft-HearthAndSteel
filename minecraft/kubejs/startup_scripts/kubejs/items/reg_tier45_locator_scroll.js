// startup_scripts/kubejs/items/reg_tier45_locator_scroll.js
// Registers the Tier 4-5 structure locator scroll.
// Unused scrolls stack up to 64; used scrolls receive unique NBT (name/lore/coords)
// so they no longer stack with unused scrolls or scrolls pointing elsewhere.

StartupEvents.registry('item', event => {
    event.create('tier45_locator_scroll')
        .displayName('Cuộn Dẫn Đường Bậc 4–5')
        .texture('kubejs:item/structure_locator_scroll')
        .rarity('rare')
        .glow(true)
        .maxStackSize(64)
        .tooltip('§7Chuột phải (ở Overworld) để tìm ngẫu nhiên 1 công trình §6Bậc 4 hoặc 5§7.')
        .tooltip('§a§o✓ Không lặp lại vị trí (X, Z) trên toàn server.')
        .tooltip('§e§oChưa dùng: xếp chồng được | Đã dùng: ghi tọa độ cố định.');
});
