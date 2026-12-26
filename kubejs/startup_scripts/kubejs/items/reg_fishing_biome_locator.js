// startup_scripts/kubejs/items/reg_fishing_biome_locator.js
// Registers the Fishing Biome Locator scroll (reuses existing structure_locator_scroll texture).

StartupEvents.registry('item', event => {
    event.create('fishing_biome_locator')
        .displayName('Hải Đồ Dò Biome Câu Cá')
        .texture('kubejs:item/structure_locator_scroll')
        .rarity('uncommon')
        .maxStackSize(16)
        .tooltip('§7Chuột phải (ở Overworld) để dò tọa độ §bBiome câu cá gần nhất§7.')
        .tooltip('§a§oHỗ trợ: Nước ngọt, Sa mạc, Biển lạnh, Biển thường, Rừng rậm, Đầm lầy, Đảo nấm.')
        .tooltip('§e§oĐã dùng: ghi sẵn tọa độ (X, Y, Z) vào vật phẩm.');
});
