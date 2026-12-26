// Tên file: kubejs/startup_scripts/minecraft/modifications/weapons/modify_iron_tools.js
// Mục đích: Chỉnh sửa độ bền cho toàn bộ Công Cụ & Vũ Khí Sắt thành 5000.

ItemEvents.modification(event => {
    const ironTools = [
        'minecraft:iron_sword',
        'minecraft:iron_shovel',
        'minecraft:iron_pickaxe',
        'minecraft:iron_axe',
        'minecraft:iron_hoe'
    ];
    ironTools.forEach(tool => {
        event.modify(tool, item => {
            item.setMaxDamage(5000);
        });
    });
});
