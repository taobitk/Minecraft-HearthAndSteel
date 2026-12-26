// server_scripts/kubejs/recipes/add_fishing_pier_locator_recipe.js
// -----------------------------------------------------------------
// Công thức chế tạo Hải Đồ tìm Bến Cá (Lão Ngư Ông - kubejs:fishing_pier):
//   1 con cá bất kỳ (#minecraft:fishes) -> 1 kubejs:fishing_biome_locator
//   (Khi chưa có NBT biome_group, fishing_biome_locator.js mặc định dò 'pier'.)
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    event.shapeless('kubejs:fishing_biome_locator', ['#minecraft:fishes'])
        .id('kubejs:craft_fishing_pier_locator');
});
