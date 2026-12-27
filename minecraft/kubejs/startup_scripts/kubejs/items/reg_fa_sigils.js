// startup_scripts/kubejs/items/reg_fa_sigils.js
// -----------------------------------------------------------------
// 5 upgrade sigils for Fantasy Armor (+0 -> +1 -> +2 -> +3 -> +4 -> +5).
// Off-hand any fantasy_armor piece and right-click with matching sigil
// in main hand to upgrade +1 tier (preserves ALL enchantments & NBT).
// -----------------------------------------------------------------

StartupEvents.registry('item', event => {
    event.create('fa_sigil_1')
        .displayName('§eẤn Cường Hóa Giáp +1 (Vàng)')
        .texture('kubejs:item/compressed_gold_ingot')
        .rarity('uncommon')
        .maxStackSize(16)
        .tooltip('§7Cầm giáp Fantasy Armor §f+0§7 ở tay phụ, chuột phải để nâng lên §e+1§7.')
        .tooltip('§a§o✓ Giữ nguyên toàn bộ Enchant & RepairCost.');

    event.create('fa_sigil_2')
        .displayName('§aẤn Cường Hóa Giáp +2 (Lục bảo)')
        .texture('kubejs:item/nature_gem')
        .rarity('uncommon')
        .maxStackSize(16)
        .tooltip('§7Cầm giáp Fantasy Armor §e+1§7 ở tay phụ, chuột phải để nâng lên §a+2§7.')
        .tooltip('§a§o✓ Giữ nguyên toàn bộ Enchant & RepairCost.');

    event.create('fa_sigil_3')
        .displayName('§bẤn Cường Hóa Giáp +3 (Kim cương)')
        .texture('kubejs:item/compressed_diamond')
        .rarity('rare')
        .glow(true)
        .maxStackSize(16)
        .tooltip('§7Cầm giáp Fantasy Armor §a+2§7 ở tay phụ, chuột phải để nâng lên §b+3§7.')
        .tooltip('§a§o✓ Giữ nguyên toàn bộ Enchant & RepairCost.');

    event.create('fa_sigil_4')
        .displayName('§dẤn Cường Hóa Giáp +4 (Netherite)')
        .texture('kubejs:item/compressed_netherite_ingot')
        .rarity('epic')
        .glow(true)
        .maxStackSize(16)
        .tooltip('§7Cầm giáp Fantasy Armor §b+3§7 ở tay phụ, chuột phải để nâng lên §d+4§7.')
        .tooltip('§a§o✓ Giữ nguyên toàn bộ Enchant & RepairCost.');

    event.create('fa_sigil_5')
        .displayName('§6§lẤn Cường Hóa Giáp +5 (Endgame)')
        .texture('kubejs:item/magic_orb')
        .rarity('epic')
        .glow(true)
        .maxStackSize(16)
        .tooltip('§7Cầm giáp Fantasy Armor §d+4§7 ở tay phụ, chuột phải để nâng lên §6§l+5§7.')
        .tooltip('§6§o★ Mặc đủ bộ 4 món +5 để mở hiệu ứng đặc biệt!');
});
