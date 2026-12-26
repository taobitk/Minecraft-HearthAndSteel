// startup_scripts/epicfight_leonidas/modifications/modify_leonidas_attributes.js
// -----------------------------------------------------------------
// Thiết lập chỉ số gốc (Base Attributes) cho Leonidas
// Base Max HP: 1500 | Base Attack Damage: 30
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {
    event.modify('epicfight_leonidas:leonidas', builder => {
        builder.add('minecraft:generic.max_health', 1500.0);
        builder.add('minecraft:generic.attack_damage', 30.0);
    });
});
