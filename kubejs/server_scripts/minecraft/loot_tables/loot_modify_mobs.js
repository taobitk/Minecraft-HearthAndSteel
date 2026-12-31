// Tên file: kubejs/server_scripts/loot_tables/loot_modify_mobs.js
// Mục đích: Tùy chỉnh rơi Phôi Đồng, giữ 30% tỉ lệ rơi Đầu Xương Đen và thêm 5% tỉ lệ rơi Đầu Xương Trắng,
//            đồng thời đặt tỉ lệ rơi 100% (1-3 cái) cho Xương (Skeleton), Thịt Zombie (Zombie) và Thuốc Súng (Creeper).

LootJS.modifiers(event => {
    // 1. ZOMBIE PIGLIN: Xóa hạt vàng, phôi vàng và kiếm vàng
    event.addEntityLootModifier('minecraft:zombified_piglin')
        .removeLoot([
            'minecraft:gold_nugget',
            'minecraft:gold_ingot',
            'minecraft:golden_sword'
        ]);

    // 2. IRON GOLEM: Giới hạn chỉ rơi 1-2 Sắt
    event.addEntityLootModifier('minecraft:iron_golem')
        .removeLoot([
            'minecraft:iron_ingot',
            'minecraft:poppy'
        ])
        .addLoot(
            LootEntry.of('minecraft:iron_ingot').limitCount(1, 2)
        );

    // 3a. WITHER SKELETON: Giữ 30% tỉ lệ rơi Đầu Lâu Xương Đen (Wither Skeleton Skull)
    event.addEntityLootModifier('minecraft:wither_skeleton')
        .removeLoot(['minecraft:wither_skeleton_skull'])
        .randomChance(0.30)
        .addLoot('minecraft:wither_skeleton_skull');

    // 17 Loại Zombie (Vanilla + Variants & Ventures + Unique Mobs)
    const zombieTypes = [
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
        'unique_mobs:blossom_zombie'
    ];

    // 11 Loại Skeleton (Vanilla + Variants & Ventures + Unique Mobs)
    const skeletonTypes = [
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

    // Toàn bộ 28 loại Xác Sống & Xương
    const undeadTypes = zombieTypes.concat(skeletonTypes);

    // 3b. SKELETONS (Xương trắng & các biến thể): Thêm 5% tỉ lệ rơi Đầu Lâu Xương Trắng (Skeleton Skull)
    const skeletonHeadTypes = skeletonTypes.filter(id => id !== 'minecraft:wither_skeleton');
    skeletonHeadTypes.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot(['minecraft:skeleton_skull'])
            .randomChance(0.05)
            .addLoot('minecraft:skeleton_skull');
    });

    // 4. ZOMBIES (Toàn bộ 17 loại) -> 100% rơi 1-3 Thịt Zombie (Rotten Flesh)
    zombieTypes.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot('minecraft:rotten_flesh')
            .addWeightedLoot([
                Item.of('minecraft:rotten_flesh', 3),
                Item.of('minecraft:rotten_flesh', 2),
                Item.of('minecraft:rotten_flesh', 1)
            ]);
    });

    // 5. SKELETONS (Toàn bộ 11 loại) -> 100% rơi 1-3 Xương (Bone)
    skeletonTypes.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot('minecraft:bone')
            .addWeightedLoot([
                Item.of('minecraft:bone', 3),
                Item.of('minecraft:bone', 2),
                Item.of('minecraft:bone', 1)
            ]);
    });

    // 6. CREEPER -> 100% rơi 1-3 Thuốc Súng (Gunpowder)
    event.addEntityLootModifier('minecraft:creeper')
        .removeLoot('minecraft:gunpowder')
        .addWeightedLoot([
            Item.of('minecraft:gunpowder', 3),
            Item.of('minecraft:gunpowder', 2),
            Item.of('minecraft:gunpowder', 1)
        ]);

    // 7. Loại bỏ sắt rác/cà rốt/khoai tây/hành/đồng cũ cho 28 undead
    undeadTypes.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot([
                'minecraft:iron_ingot',
                'minecraft:iron_nugget',
                'minecraft:carrot',
                'minecraft:potato',
                'farmersdelight:onion',
                'minecraft:copper_ingot'
            ]);
    });

    // 7b. Quái thường (trừ 3 con Elite trùng bảng ở loot_tiered_mob_rewards.js): rơi 2-3 đồng
    const ELITE_OVERLAP = {
        'unique_mobs:armored_zombie': true,
        'unique_mobs:ender_skeleton': true,
        'unique_mobs:wither_zombie': true
    };
    const extraNormalCopperMobs = [
        // Creepers (10)
        'minecraft:creeper',
        'unique_mobs:burrowing_creeper',
        'unique_mobs:ender_creeper',
        'unique_mobs:lightning_creeper',
        'unique_mobs:sculk_creeper',
        'unique_mobs:frost_creeper',
        'unique_mobs:magma_creeper',
        'unique_mobs:toxic_creeper',
        'unique_mobs:wither_creeper',
        'unique_mobs:blossom_creeper',
        // Spiders (8)
        'minecraft:spider',
        'minecraft:cave_spider',
        'unique_mobs:jumping_spider',
        'unique_mobs:spitting_spider',
        'unique_mobs:web_spinner_spider',
        'unique_mobs:ice_spider',
        'unique_mobs:magma_spider',
        'unique_mobs:wither_spider',
        // Endermen thường (2)
        'minecraft:enderman',
        'unique_mobs:blossom_enderman',
        // tkvm_undead thường (9)
        'tkvm_undead:brute_skeleton',
        'tkvm_undead:crawler',
        'tkvm_undead:engarde_skeleton',
        'tkvm_undead:horde_skeleton',
        'tkvm_undead:horde_zombie',
        'tkvm_undead:landsknecht_skeleton',
        'tkvm_undead:mercenary_skeleton',
        'tkvm_undead:mercenary_zombie',
        'tkvm_undead:sprinter'
    ];

    // 8. Chặn hành (farmersdelight:onion) rơi từ toàn bộ Illager / cướp bóc
    const illagerTypes = [
        'minecraft:pillager',
        'minecraft:vindicator',
        'minecraft:evoker',
        'minecraft:illusioner',
        'minecraft:ravager',
        'minecraft:witch',
        'illagerinvasion:alchemist',
        'illagerinvasion:archivist',
        'illagerinvasion:basher',
        'illagerinvasion:firecaller',
        'illagerinvasion:inquisitor',
        'illagerinvasion:invoker',
        'illagerinvasion:marauder',
        'illagerinvasion:necromancer',
        'illagerinvasion:provoker',
        'illagerinvasion:sorcerer',
        'illagerinvasion:surrendered',
        'takesapillage:archer',
        'takesapillage:legioner',
        'takesapillage:skirmisher'
    ];
    illagerTypes.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot(['farmersdelight:onion', 'minecraft:copper_ingot']);
    });

    const normalCopperMobs = undeadTypes
        .filter(id => !ELITE_OVERLAP[id])
        .concat(extraNormalCopperMobs)
        .concat(illagerTypes);

    normalCopperMobs.forEach(mob => {
        if (!ELITE_OVERLAP[mob]) {
            event.addEntityLootModifier(mob)
                .removeLoot(['minecraft:copper_ingot'])
                .addWeightedLoot([
                    Item.of('minecraft:copper_ingot', 2).withChance(60), // 60% rơi 2 đồng
                    Item.of('minecraft:copper_ingot', 3).withChance(40)  // 40% rơi 3 đồng
                ]);
        }
    });

    // 9. Chặn cứng epicfight:skillbook khỏi toàn bộ mob (phòng hờ ngoài epicfight-common.toml = -100)
    event.addLootTypeModifier(LootType.ENTITY)
        .removeLoot(['epicfight:skillbook', 'farmersdelight:onion']);

    // 10. Xoá toàn bộ vũ khí simplyswords:* rơi từ Ender Dragon
    event.addEntityLootModifier('minecraft:ender_dragon')
        .removeLoot(Ingredient.of('@simplyswords'));
});
