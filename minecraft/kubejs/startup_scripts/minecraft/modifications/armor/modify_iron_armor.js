// Tên file: kubejs/startup_scripts/minecraft/modifications/armor/modify_iron_armor.js
// Mục đích: Chỉnh sửa độ bền cho toàn bộ Giáp Sắt thành 5000.

ItemEvents.modification(event => {
    const ironArmor = [
        'minecraft:iron_helmet',
        'minecraft:iron_chestplate',
        'minecraft:iron_leggings',
        'minecraft:iron_boots'
    ];
    ironArmor.forEach(armor => {
        event.modify(armor, item => {
            item.setMaxDamage(5000);
        });
    });
});
