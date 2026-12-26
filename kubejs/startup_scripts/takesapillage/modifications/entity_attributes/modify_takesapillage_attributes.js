// startup_scripts/takesapillage/modifications/entity_attributes/modify_takesapillage_attributes.js
// -----------------------------------------------------------------
// Tự động đồng bộ từ Bảng Đánh Giá & Cân Bằng Quái Vật (Takes A Pillage Mobs)
// Tổng số quái vật điều chỉnh: 4
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // [Illagers_and_Raids] Archer (Pillager Cung Thủ)
    // takesapillage:archer
    event.modify('takesapillage:archer', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Skirmisher (Kẻ Đột Kích Dao Găm)
    // takesapillage:skirmisher
    event.modify('takesapillage:skirmisher', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 7.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Legioner (Lính Quân Đoàn Thiết Giáp Khiên)
    // takesapillage:legioner
    event.modify('takesapillage:legioner', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 7.0);
        builder.add('minecraft:generic.armor', 8.0);
    });

    // [Allies_and_Guards] Clay Golem (Người Đất Sét Bảo Vệ)
    // takesapillage:clay_golem
    event.modify('takesapillage:clay_golem', builder => {
        builder.add('minecraft:generic.max_health', 100.0);
        builder.add('minecraft:generic.attack_damage', 10.0);
        builder.add('minecraft:generic.armor', 10.0);
    });

});
