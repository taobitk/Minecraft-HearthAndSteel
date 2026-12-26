// startup_scripts/guardvillagers/modifications/entity_attributes/modify_guardvillagers_attributes.js
// -----------------------------------------------------------------
// Tự động đồng bộ từ Bảng Đánh Giá & Cân Bằng Quái Vật (Guard Villagers)
// Tổng số quái vật điều chỉnh: 1
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // [Allies_and_Guards] Guard (Vệ Binh Dân Làng)
    // guardvillagers:guard
    event.modify('guardvillagers:guard', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

});
