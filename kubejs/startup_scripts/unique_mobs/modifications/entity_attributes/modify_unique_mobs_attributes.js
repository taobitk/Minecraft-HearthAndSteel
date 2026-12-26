// startup_scripts/unique_mobs/modifications/entity_attributes/modify_unique_mobs_attributes.js
// -----------------------------------------------------------------
// Tự động đồng bộ từ Bảng Đánh Giá & Cân Bằng Quái Vật (Spooki's Unique Mobs)
// Tổng số quái vật điều chỉnh: 34
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // [Zombies] Sprinter Zombie (Zombie Chạy Nhanh)
    // unique_mobs:sprinter_zombie
    event.modify('unique_mobs:sprinter_zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.45);
    });

    // [Zombies] Armored Zombie (Zombie Thiết Giáp)
    // unique_mobs:armored_zombie
    event.modify('unique_mobs:armored_zombie', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Venomous Zombie (Zombie Độc Tố)
    // unique_mobs:venomous_zombie
    event.modify('unique_mobs:venomous_zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Plague Zombie (Zombie Dịch Bệnh)
    // unique_mobs:plague_zombie
    event.modify('unique_mobs:plague_zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Builder Zombie (Zombie Thợ Xây)
    // unique_mobs:builder_zombie
    event.modify('unique_mobs:builder_zombie', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Frozen Zombie (Zombie Băng)
    // unique_mobs:frozen_zombie
    event.modify('unique_mobs:frozen_zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Infernal Zombie (Zombie Hỏa Ngục)
    // unique_mobs:infernal_zombie
    event.modify('unique_mobs:infernal_zombie', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Wither Zombie (Zombie Khô Héo)
    // unique_mobs:wither_zombie
    event.modify('unique_mobs:wither_zombie', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 8.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Ender Zombie (Zombie Dịch Chuyển)
    // unique_mobs:ender_zombie
    event.modify('unique_mobs:ender_zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Zombies] Blossom Zombie (Zombie Anh Đào)
    // unique_mobs:blossom_zombie
    event.modify('unique_mobs:blossom_zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.30);
    });

    // [Skeletons] Multishot Skeleton (Xương Bắn Chùm)
    // unique_mobs:multishot_skeleton
    event.modify('unique_mobs:multishot_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 6.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Sniper Skeleton (Xương Bắn Tỉa Tầm Xa)
    // unique_mobs:sniper_skeleton
    event.modify('unique_mobs:sniper_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 6.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Poison Skeleton (Xương Tẩm Độc)
    // unique_mobs:poison_skeleton
    event.modify('unique_mobs:poison_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Ember Skeleton (Xương Tàn Lửa)
    // unique_mobs:ember_skeleton
    event.modify('unique_mobs:ember_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Ender Skeleton (Xương Hư Không)
    // unique_mobs:ender_skeleton
    event.modify('unique_mobs:ender_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Blossom Skeleton (Xương Hoa Anh Đào)
    // unique_mobs:blossom_skeleton
    event.modify('unique_mobs:blossom_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Spiders_and_Arthropods] Jumping Spider (Nhện Nhảy Cóc Tầm Xa)
    // unique_mobs:jumping_spider
    event.modify('unique_mobs:jumping_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Spiders_and_Arthropods] Spitting Spider (Nhện Nhổ Tơ Độc)
    // unique_mobs:spitting_spider
    event.modify('unique_mobs:spitting_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Spiders_and_Arthropods] Web Spinner Spider (Nhện Giăng Bẫy Tơ)
    // unique_mobs:web_spinner_spider
    event.modify('unique_mobs:web_spinner_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Spiders_and_Arthropods] Ice Spider (Nhện Băng)
    // unique_mobs:ice_spider
    event.modify('unique_mobs:ice_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Spiders_and_Arthropods] Magma Spider (Nhện Nham Thạch)
    // unique_mobs:magma_spider
    event.modify('unique_mobs:magma_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Spiders_and_Arthropods] Wither Spider (Nhện Khô Héo)
    // unique_mobs:wither_spider
    event.modify('unique_mobs:wither_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Endermen] Assassin Enderman (Enderman Sát Thủ)
    // unique_mobs:assassin_enderman
    event.modify('unique_mobs:assassin_enderman', builder => {
        builder.add('minecraft:generic.max_health', 45.0);
        builder.add('minecraft:generic.attack_damage', 10.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Endermen] Enraged Enderman (Enderman Cuồng Nộ)
    // unique_mobs:enraged_enderman
    event.modify('unique_mobs:enraged_enderman', builder => {
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Endermen] Blossom Enderman (Enderman Hoa Anh Đào)
    // unique_mobs:blossom_enderman
    event.modify('unique_mobs:blossom_enderman', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Blast Blaze (Blaze Nổ Công Phá)
    // unique_mobs:blast_blaze
    event.modify('unique_mobs:blast_blaze', builder => {
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Brand Blaze (Blaze Khắc Hỏa)
    // unique_mobs:brand_blaze
    event.modify('unique_mobs:brand_blaze', builder => {
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Soul Blaze (Blaze Lửa Linh Hồn Lam)
    // unique_mobs:soul_blaze
    event.modify('unique_mobs:soul_blaze', builder => {
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Storm Blaze (Blaze Bão Tố)
    // unique_mobs:storm_blaze
    event.modify('unique_mobs:storm_blaze', builder => {
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Wither Blaze (Blaze Khô Héo)
    // unique_mobs:wither_blaze
    event.modify('unique_mobs:wither_blaze', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Special_and_Pests] Blightling (Ấu Trùng Tàn Tích)
    // unique_mobs:blightling
    event.modify('unique_mobs:blightling', builder => {
        builder.add('minecraft:generic.max_health', 5.0);
        builder.add('minecraft:generic.attack_damage', 1.0);
        builder.add('minecraft:generic.armor', 1.0);
    });

    // [Special_and_Pests] Obsidling (Ấu Trùng Hắc Diện Thạch)
    // unique_mobs:obsidling
    event.modify('unique_mobs:obsidling', builder => {
        builder.add('minecraft:generic.max_health', 5.0);
        builder.add('minecraft:generic.attack_damage', 1.0);
        builder.add('minecraft:generic.armor', 1.0);
    });

    // [Special_and_Pests] Rageling (Ấu Trùng Cuồng Bạo)
    // unique_mobs:rageling
    event.modify('unique_mobs:rageling', builder => {
        builder.add('minecraft:generic.max_health', 5.0);
        builder.add('minecraft:generic.attack_damage', 1.0);
        builder.add('minecraft:generic.armor', 1.0);
    });

    // [Special_and_Pests] Skitterling (Bọ Lắt Léo)
    // unique_mobs:skitterling
    event.modify('unique_mobs:skitterling', builder => {
        builder.add('minecraft:generic.max_health', 5.0);
        builder.add('minecraft:generic.attack_damage', 1.0);
        builder.add('minecraft:generic.armor', 1.0);
    });

});
