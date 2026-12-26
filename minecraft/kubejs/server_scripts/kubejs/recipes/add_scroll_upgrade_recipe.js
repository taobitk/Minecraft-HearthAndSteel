// server_scripts/kubejs/recipes/add_scroll_upgrade_recipe.js
// -----------------------------------------------------------------
// Cơ chế Ghép Đổi Cấp: 4 Cuộn Common Scroll -> 1 Cuộn Ancient Scroll
// Cho phép người chơi tái chế các cuộn sơ cấp thừa khi đã học hết công thức
// -----------------------------------------------------------------

ServerEvents.recipes(event => {

    // Ghép không định hình (Shapeless): 4 Bí Kíp Thợ Rèn (Common Scroll) -> 1 Cổ Thư Rèn Đúc (Ancient Scroll)
    event.shapeless('kubejs:ancient_scroll', [
        'kubejs:common_scroll',
        'kubejs:common_scroll',
        'kubejs:common_scroll',
        'kubejs:common_scroll'
    ]);

});
