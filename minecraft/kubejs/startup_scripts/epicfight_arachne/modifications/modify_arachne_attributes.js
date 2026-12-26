// startup_scripts/epicfight_arachne/modifications/modify_arachne_attributes.js
// -----------------------------------------------------------------
// Thiết lập chỉ số gốc (Base Attributes) cho Arachne
// Base Max HP: 1600 | Base Attack Damage: 20
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {
    event.modify('epicfight_arachne:arachne', builder => {
        builder.add('minecraft:generic.max_health', 1600.0);
        builder.add('minecraft:generic.attack_damage', 20.0);
    });
});
