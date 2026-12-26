// Tên file: kubejs/server_scripts/mechanics/minecraft/mech_zombie_drop_restriction.js
// Mục đích: Ép các loại zombie và xương chỉ được phép rơi ra đồ cơ bản (Thịt thối, Xương, Mũi tên) và Phôi đồng, loại bỏ toàn bộ trang bị rác khi chết.

EntityEvents.drops(event => {
    try {
        let entity = event.entity;
        if (!entity) return;

        // Danh sách 28 loại xác sống & xương áp dụng
        const undeadTypes = [
            // 17 loại Zombie
            'minecraft:zombie',
            'minecraft:husk',
            'minecraft:drowned',
            'minecraft:zombie_villager',
            'minecraft:zombified_piglin',
            'variantsandventures:thicket',
            'variantsandventures:gelid',
            'unique_mobs:sprinter_zombie',
            'unique_mobs:armored_zombie',
            'unique_mobs:venomous_zombie',
            'unique_mobs:plague_zombie',
            'unique_mobs:builder_zombie',
            'unique_mobs:frozen_zombie',
            'unique_mobs:infernal_zombie',
            'unique_mobs:wither_zombie',
            'unique_mobs:ender_zombie',
            'unique_mobs:blossom_zombie',
            // 11 loại Skeleton
            'minecraft:skeleton',
            'minecraft:stray',
            'minecraft:wither_skeleton',
            'variantsandventures:verdant',
            'variantsandventures:murk',
            'unique_mobs:multishot_skeleton',
            'unique_mobs:sniper_skeleton',
            'unique_mobs:poison_skeleton',
            'unique_mobs:ember_skeleton',
            'unique_mobs:ender_skeleton',
            'unique_mobs:blossom_skeleton'
        ];

        let eType = (global.MobEquipCore && global.MobEquipCore.getEntityId)
            ? global.MobEquipCore.getEntityId(entity)
            : String(entity.type).replace(/^entity\.([^.]+)\./, '$1:');

        if (undeadTypes.includes(eType)) {
            // Cho phép các vật phẩm nguyên liệu cơ bản + Phôi Đồng + drop đặc trưng của quái biến thể
            const allowedItems = [
                'minecraft:rotten_flesh',          // Thịt thối
                'minecraft:bone',                  // Xương
                'minecraft:arrow',                 // Mũi tên
                'minecraft:tipped_arrow',          // Mũi tên hiệu ứng
                'minecraft:spectral_arrow',        // Mũi tên quang phổ (Sniper skeleton)
                'minecraft:skeleton_skull',        // Đầu lâu Skeleton
                'minecraft:wither_skeleton_skull', // Đầu lâu Wither Skeleton
                'minecraft:copper_ingot',          // Phôi đồng
                // Drop đặc trưng của Unique Mobs & Biến thể:
                'minecraft:sugar',                 // Sprinter zombie
                'minecraft:spider_eye',            // Venomous zombie, Poison skeleton
                'minecraft:fermented_spider_eye',  // Plague zombie
                'minecraft:cobblestone',           // Builder zombie
                'minecraft:snowball',              // Frozen zombie, Gelid
                'minecraft:packed_ice',            // Frozen zombie
                'minecraft:magma_cream',           // Infernal zombie
                'minecraft:coal',                  // Wither zombie
                'minecraft:ender_pearl',           // Ender zombie, Ender skeleton
                'minecraft:cherry_leaves',         // Blossom zombie, Blossom skeleton
                'minecraft:blaze_powder'           // Ember skeleton
            ];

            let drops = event.drops;
            
            // Duyệt ngược danh sách drop từ cuối về đầu để xóa an toàn
            for (let i = drops.size() - 1; i >= 0; i--) {
                let itemEntity = drops.get(i);
                if (itemEntity) {
                    let itemStack = itemEntity.item;
                    if (itemStack) {
                        let itemId = String(itemStack.id);
                        
                        // Nếu vật phẩm rơi ra KHÔNG nằm trong danh sách được phép -> Xóa bỏ khỏi danh sách rơi đồ
                        if (!allowedItems.includes(itemId)) {
                            drops.remove(i);
                        }
                    }
                }
            }
        }
    } catch (err) { }
});
