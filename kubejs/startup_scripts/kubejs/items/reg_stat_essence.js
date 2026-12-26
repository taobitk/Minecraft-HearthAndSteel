// startup_scripts/kubejs/items/reg_stat_essence.js
// Registers a single reusable item (kubejs:stat_essence) that permanently boosts
// player base stats on right-click. Specific stat/amount/tier live in NBT.

StartupEvents.registry('item', event => {
    event.create('stat_essence')
        .displayName('Tinh Chất Chỉ Số')
        .texture('kubejs:item/magic_orb')
        .rarity('epic')
        .glow(true)
        .maxStackSize(64)
        .tooltip('§7Chuột phải để hấp thụ và tăng §avĩnh viễn§7 chỉ số gốc.')
        .tooltip('§eDùng 1 lần sẽ biến mất. Không mất khi chết.');
});
