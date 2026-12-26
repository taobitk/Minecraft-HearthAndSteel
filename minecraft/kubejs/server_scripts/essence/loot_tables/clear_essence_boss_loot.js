// server_scripts/essence/loot_tables/clear_essence_boss_loot.js
// -----------------------------------------------------------------
// Xoá toàn bộ loot gốc của 2 boss mod Essence để user tự thiết kế
// hệ thống loot boss tập trung 1 thể.
// -----------------------------------------------------------------

LootJS.modifiers(event => {
    if (!Platform.isLoaded('essence')) return;

    event.addEntityLootModifier('essence:enlightened_one').removeLoot(/.*/);
    event.addEntityLootModifier('essence:withered_slave_knight').removeLoot(/.*/);

    console.info('[EssenceBossLoot] Cleared all drops for essence:enlightened_one and essence:withered_slave_knight.');
});
