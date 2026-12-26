// Tự động tạo bởi Loot Remover Generator (gen_remove_loot.py)
// Thời gian tạo: 2026-10-02 21:19:41
// Ghi chú: Xóa triệt để toàn bộ đồ kim cương và các bộ giáp sắt, xích, vàng khỏi mọi loot table

LootJS.modifiers(event => {
    console.log('[LootRemover] Đang áp dụng bộ lọc xóa loot toàn cục (/.*/)...');

    // Áp dụng modifier cho TẤT CẢ loot table (quái rơi, rương nhặt, câu cá, khảo cổ...)
    let globalModifier = event.addLootTableModifier(/.*/);

    // ==================================================
    // 2. XÓA TỪNG ITEM CỤ THỂ KHỎI LOOT
    // ==================================================
    globalModifier.removeLoot([
        'minecraft:diamond_helmet',
        'minecraft:diamond_chestplate',
        'minecraft:diamond_leggings',
        'minecraft:diamond_boots',
        'minecraft:diamond_sword',
        'minecraft:diamond_pickaxe',
        'minecraft:diamond_axe',
        'minecraft:diamond_shovel',
        'minecraft:diamond_hoe',
        'minecraft:diamond_horse_armor',
        'minecraft:iron_helmet',
        'minecraft:iron_chestplate',
        'minecraft:iron_leggings',
        'minecraft:iron_boots',
        'minecraft:iron_horse_armor',
        'minecraft:chainmail_helmet',
        'minecraft:chainmail_chestplate',
        'minecraft:chainmail_leggings',
        'minecraft:chainmail_boots',
        'minecraft:golden_helmet',
        'minecraft:golden_chestplate',
        'minecraft:golden_leggings',
        'minecraft:golden_boots',
        'minecraft:golden_horse_armor',
    ]);

    console.log('[LootRemover] Đã áp dụng xóa loot hoàn tất!');
});
