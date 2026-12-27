// startup_scripts/kubejs/items/reg_sealed_skill_book.js
// -----------------------------------------------------------------
// Intermediate sealed item for skill book recycling (re-roll).
// Prevents the crafting table from previewing the random outcome.
// -----------------------------------------------------------------

StartupEvents.registry('item', event => {
    event.create('sealed_skill_book')
        .displayName('Sách Kỹ Năng Niêm Phong')
        .texture('kubejs:item/ancient_scroll')
        .rarity('rare')
        .glow(true)
        .maxStackSize(16)
        .tooltip('§7Chuột phải để mở niêm phong và nhận 1 Sách Kỹ Năng ngẫu nhiên (Bậc 1–3).')
        .tooltip('§a§o✓ Ưu tiên kỹ năng khác với 2 cuốn đã ghép.');
});
