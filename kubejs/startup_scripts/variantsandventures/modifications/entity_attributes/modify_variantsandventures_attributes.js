// startup_scripts/variantsandventures/modifications/entity_attributes/modify_variantsandventures_attributes.js
// -----------------------------------------------------------------
// Tự động đồng bộ từ Bảng Đánh Giá & Cân Bằng Quái Vật (Variants & Ventures Mobs)
// Tổng số quái vật điều chỉnh: 4
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // [Zombies] Thicket (Zombie Rừng Rậm)
    // variantsandventures:thicket
    event.modify('variantsandventures:thicket', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Zombies] Gelid (Zombie Băng Giá)
    // variantsandventures:gelid
    event.modify('variantsandventures:gelid', builder => {
        builder.add('minecraft:generic.max_health', 40.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Verdant (Xương Lá Xanh)
    // variantsandventures:verdant
    event.modify('variantsandventures:verdant', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

    // [Skeletons] Murk (Xương Đầm Lầy Bùn)
    // variantsandventures:murk
    event.modify('variantsandventures:murk', builder => {
        builder.add('minecraft:generic.max_health', 35.0);
        builder.add('minecraft:generic.attack_damage', 5.0);
        builder.add('minecraft:generic.armor', 5.0);
        builder.add('minecraft:generic.movement_speed', 0.35);
    });

});
