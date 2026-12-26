// server_scripts/common/recipes/add_boss_atlas_recipe.js
// -----------------------------------------------------------------
// Công thức ghép La Bàn Chinh Phục Boss (boss_compass:boss_atlas):
//   efn:deepdark_heart (Tim Warden) + minecraft:dragon_egg (Trứng Rồng) + minecraft:nether_star
//   Dùng vĩnh viễn, không tiêu hao, mở GUI tìm toàn bộ Boss Sử Thi & Huyền Thoại.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('boss_compass')) return;
    event.shapeless('boss_compass:boss_atlas', [
        'efn:deepdark_heart',
        'minecraft:dragon_egg',
        'minecraft:nether_star'
    ]).id('kubejs:craft_boss_atlas');
});
