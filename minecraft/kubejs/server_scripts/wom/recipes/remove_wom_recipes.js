// server_scripts/wom/recipes/remove_wom_recipes.js
// -----------------------------------------------------------------
// Xóa toàn bộ công thức chế tạo mặc định của mod Weapons of Miracles (wom)
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    console.log('[RecipeRemover] Đang áp dụng xóa công thức wom...');

    // ==================================================
    // 1. XÓA TOÀN BỘ CÔNG THỨC THEO MOD ID
    // ==================================================
    event.remove({ mod: 'wom' });

    console.log('[RecipeRemover] Đã xóa công thức wom thành công!');
});
