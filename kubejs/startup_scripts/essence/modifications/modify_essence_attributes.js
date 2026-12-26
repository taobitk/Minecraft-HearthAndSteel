// startup_scripts/essence/modifications/modify_essence_attributes.js
// -----------------------------------------------------------------
// Elevates Essence 0.1.4 bosses from placeholder stats (80 HP / 2 ATK / 6 ARM)
// to match the pack's mid-tier boss curve.
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {
    event.modify('essence:withered_slave_knight', builder => {
        builder.add('minecraft:generic.max_health', 1000.0);
        builder.add('minecraft:generic.attack_damage', 20.0);
        builder.add('minecraft:generic.armor', 30.0);
    });

    event.modify('essence:enlightened_one', builder => {
        builder.add('minecraft:generic.max_health', 1000.0);
        builder.add('minecraft:generic.attack_damage', 18.0);
        builder.add('minecraft:generic.armor', 30.0);
    });
});
