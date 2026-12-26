// startup_scripts/minecraft/modifications/entity_attributes/modify_vanilla_mobs_attributes.js
// -----------------------------------------------------------------
// Tự động đồng bộ từ Bảng Đánh Giá & Cân Bằng Quái Vật (Vanilla Mobs & Bosses)
// Tổng số quái vật điều chỉnh: 31
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // [Zombies] Zombie
    // minecraft:zombie
    event.modify('minecraft:zombie', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Zombies] Husk (Zombie sa mạc)
    // minecraft:husk
    event.modify('minecraft:husk', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Zombies] Drowned (Zombie chết đuối)
    // minecraft:drowned
    event.modify('minecraft:drowned', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Zombies] Zombie Villager
    // minecraft:zombie_villager
    event.modify('minecraft:zombie_villager', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Zombies] Zombified Piglin
    // minecraft:zombified_piglin
    event.modify('minecraft:zombified_piglin', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Skeleton (Bộ Xương Cung Thủ)
    // minecraft:skeleton
    event.modify('minecraft:skeleton', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Stray (Xương Băng Tuyết)
    // minecraft:stray
    event.modify('minecraft:stray', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Wither Skeleton (Xương Đen Địa Ngục)
    // minecraft:wither_skeleton
    event.modify('minecraft:wither_skeleton', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 10.0);
        builder.add('minecraft:generic.armor', 10.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Spiders_and_Arthropods] Spider (Nhện Thường)
    // minecraft:spider
    event.modify('minecraft:spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Spiders_and_Arthropods] Cave Spider (Nhện Hang Độc)
    // minecraft:cave_spider
    event.modify('minecraft:cave_spider', builder => {
        builder.add('minecraft:generic.max_health', 25.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
        builder.add('minecraft:generic.movement_speed', 0.40);
    });

    // [Endermen] Enderman
    // minecraft:enderman
    event.modify('minecraft:enderman', builder => {
        builder.add('minecraft:generic.attack_damage', 10.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Pillager (Kẻ Cướp Nỏ)
    // minecraft:pillager
    event.modify('minecraft:pillager', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Vindicator (Kẻ Phục Kích Rìu Sắt)
    // minecraft:vindicator
    event.modify('minecraft:vindicator', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 10.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Evoker (Phù Thủy Triệu Hồi)
    // minecraft:evoker
    event.modify('minecraft:evoker', builder => {
        builder.add('minecraft:generic.max_health', 20.0);
    });

    // [Illagers_and_Raids] Ravager (Quái Thú Tàn Phá)
    // minecraft:ravager
    event.modify('minecraft:ravager', builder => {
        builder.add('minecraft:generic.max_health', 200.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
        builder.add('minecraft:generic.armor', 10.0);
    });

    // [Illagers_and_Raids] Witch (Mụ Phù Thủy)
    // minecraft:witch
    event.modify('minecraft:witch', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Blaze (Quỷ Lửa)
    // minecraft:blaze
    event.modify('minecraft:blaze', builder => {
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Piglin
    // minecraft:piglin
    event.modify('minecraft:piglin', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Piglin Brute (Đại Chiến Binh Heo)
    // minecraft:piglin_brute
    event.modify('minecraft:piglin_brute', builder => {
        builder.add('minecraft:generic.max_health', 80.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
        builder.add('minecraft:generic.armor', 10.0);
    });

    // [Nether_and_Blazes] Hoglin (Heo Rừng Địa Ngục)
    // minecraft:hoglin
    event.modify('minecraft:hoglin', builder => {
        builder.add('minecraft:generic.max_health', 100.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Nether_and_Blazes] Zoglin (Heo Rừng Zombie)
    // minecraft:zoglin
    event.modify('minecraft:zoglin', builder => {
        builder.add('minecraft:generic.max_health', 60.0);
        builder.add('minecraft:generic.attack_damage', 8.0);
        builder.add('minecraft:generic.armor', 6.0);
    });

    // [Nether_and_Blazes] Magma Cube (Khối Dung Nham)
    // minecraft:magma_cube
    event.modify('minecraft:magma_cube', builder => {
        builder.add('minecraft:generic.max_health', 4.0);
        builder.add('minecraft:generic.attack_damage', 3.0);
        builder.add('minecraft:generic.armor', 3.0);
    });

    // [Ghasts_and_Flying] Vex (Tiểu Quỷ)
    // minecraft:vex
    event.modify('minecraft:vex', builder => {
        builder.add('minecraft:generic.max_health', 10.0);
    });

    // [Deep_Dark_and_Bosses] Warden (Quản Ngục Deep Dark)
    // minecraft:warden
    event.modify('minecraft:warden', builder => {
        builder.add('minecraft:generic.max_health', 1500.0);
        builder.add('minecraft:generic.attack_damage', 50.0);
        builder.add('minecraft:generic.armor', 50.0);
    });

    // [Deep_Dark_and_Bosses] Wither (Trùm Khô Héo)
    // minecraft:wither
    event.modify('minecraft:wither', builder => {
        builder.add('minecraft:generic.max_health', 1800.0);
        builder.add('minecraft:generic.attack_damage', 30.0);
        builder.add('minecraft:generic.armor', 50.0);
    });

    // [Deep_Dark_and_Bosses] Ender Dragon (Rồng Ender)
    // minecraft:ender_dragon
    event.modify('minecraft:ender_dragon', builder => {
        builder.add('minecraft:generic.max_health', 2000.0);
        builder.add('minecraft:generic.attack_damage', 50.0);
        builder.add('minecraft:generic.armor', 50.0);
    });

    // [Deep_Dark_and_Bosses] Elder Guardian (Giám Hộ Cổ Đại)
    // minecraft:elder_guardian
    event.modify('minecraft:elder_guardian', builder => {
        builder.add('minecraft:generic.max_health', 500.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
        builder.add('minecraft:generic.armor', 10.0);
    });

    // [Special_and_Pests] Silverfish (Bọ Nhuyễn Thể)
    // minecraft:silverfish
    event.modify('minecraft:silverfish', builder => {
        builder.add('minecraft:generic.max_health', 5.0);
        builder.add('minecraft:generic.armor', 1.0);
    });

    // [Special_and_Pests] Endermite (Bọ Hư Không)
    // minecraft:endermite
    event.modify('minecraft:endermite', builder => {
        builder.add('minecraft:generic.max_health', 5.0);
        builder.add('minecraft:generic.attack_damage', 1.0);
        builder.add('minecraft:generic.armor', 1.0);
    });

    // [Allies_and_Guards] Iron Golem (Người Sắt)
    // minecraft:iron_golem
    event.modify('minecraft:iron_golem', builder => {
        builder.add('minecraft:generic.max_health', 200.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
        builder.add('minecraft:generic.armor', 15.0);
    });

    // [Allies_and_Guards] Snow Golem (Người Tuyết)
    // minecraft:snow_golem
    event.modify('minecraft:snow_golem', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

});
