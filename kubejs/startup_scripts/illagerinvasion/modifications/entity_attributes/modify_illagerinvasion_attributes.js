// startup_scripts/illagerinvasion/modifications/entity_attributes/modify_illagerinvasion_attributes.js
// -----------------------------------------------------------------
// Tự động đồng bộ từ Bảng Đánh Giá & Cân Bằng Quái Vật (Illager Invasion Mobs & Bosses)
// Tổng số quái vật điều chỉnh: 11
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // [Illagers_and_Raids] Basher (Đấu Sĩ Khiên Chùy)
    // illagerinvasion:basher
    event.modify('illagerinvasion:basher', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Marauder (Kẻ Cướp Rìu Chiến)
    // illagerinvasion:marauder
    event.modify('illagerinvasion:marauder', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.armor', 7.0);
    });

    // [Illagers_and_Raids] Inquisitor (Đại Quan Thẩm Phán)
    // illagerinvasion:inquisitor
    event.modify('illagerinvasion:inquisitor', builder => {
        builder.add('minecraft:generic.max_health', 150.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
        builder.add('minecraft:generic.armor', 10.0);
    });

    // [Illagers_and_Raids] Invoker (Đại Pháp Sư Tối Cao)
    // illagerinvasion:invoker
    event.modify('illagerinvasion:invoker', builder => {
        builder.add('minecraft:generic.max_health', 300.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
        builder.add('minecraft:generic.armor', 15.0);
    });

    // [Illagers_and_Raids] Necromancer (Phù Thủy Hồi Sinh Tử Khí)
    // illagerinvasion:necromancer
    event.modify('illagerinvasion:necromancer', builder => {
        builder.add('minecraft:generic.max_health', 50.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Alchemist (Nhà Giả Kim)
    // illagerinvasion:alchemist
    event.modify('illagerinvasion:alchemist', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Firecaller (Pháp Sư Hỏa Ngục)
    // illagerinvasion:firecaller
    event.modify('illagerinvasion:firecaller', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Sorcerer (Phù Thủy Huyễn Thuật)
    // illagerinvasion:sorcerer
    event.modify('illagerinvasion:sorcerer', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Provoker (Kẻ Khiêu Khích Kích Động)
    // illagerinvasion:provoker
    event.modify('illagerinvasion:provoker', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Archivist (Học Giả Cổ Tự)
    // illagerinvasion:archivist
    event.modify('illagerinvasion:archivist', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

    // [Illagers_and_Raids] Surrendered (Linh Hồn Sa Ngã)
    // illagerinvasion:surrendered
    event.modify('illagerinvasion:surrendered', builder => {
        builder.add('minecraft:generic.max_health', 30.0);
        builder.add('minecraft:generic.armor', 5.0);
    });

});
