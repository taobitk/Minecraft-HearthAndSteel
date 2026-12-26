// server_scripts/kubejs/recipes/campfire_burn_scrolls.js
// -----------------------------------------------------------------
// Cơ chế Đốt Cuộn Bí Kíp trên Lửa Trại (Hỗ trợ cả Campfire & Soul Campfire)
// 1. Common Scroll -> 1 Phôi Sắt (minecraft:iron_ingot)
// 2. Ancient Scroll -> 1 Phôi Vàng (minecraft:gold_ingot)
// 3. Mythic Scroll -> 1 Mảnh Netherite (minecraft:netherite_scrap)
// -----------------------------------------------------------------

ServerEvents.recipes(event => {

    // 1. Đốt 1 Cuộn Sơ Cấp (Common Scroll) trên lửa trại -> Ra 1 Phôi Sắt
    event.campfireCooking(
        'minecraft:iron_ingot',
        'kubejs:common_scroll'
    ).xp(0.5).cookingTime(600);

    // 2. Đốt 1 Cuộn Cổ Đại (Ancient Scroll) trên lửa trại -> Ra 1 Phôi Vàng
    event.campfireCooking(
        'minecraft:gold_ingot',
        'kubejs:ancient_scroll'
    ).xp(1.0).cookingTime(600);

    // 3. Đốt 1 Cổ Thư Thần Binh (Mythic Scroll) trên lửa trại -> Ra 1 Mảnh Netherite
    event.campfireCooking(
        'minecraft:netherite_scrap',
        'kubejs:mythic_scroll'
    ).xp(2.0).cookingTime(600);

});
