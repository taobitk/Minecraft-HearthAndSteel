// Tên file: kubejs/startup_scripts/item_modifications/minecraft/modify_diamond_armor.js
// Mục đích: Thay đổi thuộc tính gốc của Giáp Kim Cương (Tổng 25 giáp: 5/9/7/4, Toughness 10: 2.5 mỗi món, Độ bền 999999).

ItemEvents.modification(event => {
    // Mũ kim cương: Giáp 5, Toughness 2.5, Độ bền 999999
    event.modify('minecraft:diamond_helmet', item => {
        item.maxDamage = 999999;
        item.armorProtection = 5;
        item.armorToughness = 2.5;
    });

    // Áo kim cương: Giáp 9, Toughness 2.5, Độ bền 999999
    event.modify('minecraft:diamond_chestplate', item => {
        item.maxDamage = 999999;
        item.armorProtection = 9;
        item.armorToughness = 2.5;
    });

    // Quần kim cương: Giáp 7, Toughness 2.5, Độ bền 999999
    event.modify('minecraft:diamond_leggings', item => {
        item.maxDamage = 999999;
        item.armorProtection = 7;
        item.armorToughness = 2.5;
    });

    // Giày kim cương: Giáp 4, Toughness 2.5, Độ bền 999999
    event.modify('minecraft:diamond_boots', item => {
        item.maxDamage = 999999;
        item.armorProtection = 4;
        item.armorToughness = 2.5;
    });
});
