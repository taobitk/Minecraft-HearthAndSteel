// startup_scripts/common/registrations/reg_custom_armors.js
// -----------------------------------------------------------------
// Registers two custom armor sets:
//   1. kubejs:emerald_* (Tanker mid-tier: 15 ARM / 10 Tough, recolored diamond PNG)
//   2. kubejs:phantom_* (WoM endgame invisible armor: 20 ARM / 20 Tough / +50 HP)
// Exact per-piece ARM, Toughness, and MAX_HEALTH are enforced cleanly in
// modify_mod_armors.js via ItemAttributeModifierEvent.
// -----------------------------------------------------------------

ItemEvents.armorTierRegistry(event => {
    event.add('emerald', tier => {
        tier.durabilityMultiplier = 33;
        tier.slotProtections = [2, 5, 5, 3]; // boots, legs, chest, head = 15
        tier.enchantmentValue = 12;
        tier.equipSound = 'minecraft:item.armor.equip_diamond';
        tier.repairIngredient = 'minecraft:emerald';
        tier.toughness = 2.5; // 2.5 * 4 = 10
        tier.knockbackResistance = 0.0;
    });

    event.add('phantom', tier => {
        tier.durabilityMultiplier = 50;
        tier.slotProtections = [4, 6, 6, 4]; // boots, legs, chest, head = 20
        tier.enchantmentValue = 20;
        tier.equipSound = 'minecraft:item.armor.equip_netherite';
        tier.repairIngredient = 'minecraft:netherite_ingot';
        tier.toughness = 5.0; // 5.0 * 4 = 20
        tier.knockbackResistance = 0.1;
    });

    // Farming-exclusive armor matching Fishing (Neptunium): 20 ARM / 20 Tough / SA 20 / W 10
    event.add('harvest', tier => {
        tier.durabilityMultiplier = 50;
        tier.slotProtections = [3, 5, 7, 5]; // boots, legs, chest, head = 20
        tier.enchantmentValue = 16;
        tier.equipSound = 'minecraft:item.armor.equip_leather';
        tier.repairIngredient = 'farmersdelight:rice_bale';
        tier.toughness = 5.0; // 5.0 * 4 = 20
        tier.knockbackResistance = 0.0;
    });
});

StartupEvents.registry('item', event => {
    const slots = ['helmet', 'chestplate', 'leggings', 'boots'];

    slots.forEach(slot => {
        event.create(`kubejs:emerald_${slot}`, slot)
            .tier('kubejs:emerald')
            .texture(`kubejs:item/emerald_${slot}`)
            .maxDamage(999999);
    });

    slots.forEach(slot => {
        event.create(`kubejs:phantom_${slot}`, slot)
            .tier('kubejs:phantom')
            .texture(`kubejs:item/phantom_${slot}`)
            .maxDamage(999999)
            .rarity('epic');
    });

    slots.forEach(slot => {
        event.create(`kubejs:harvest_${slot}`, slot)
            .tier('kubejs:harvest')
            .texture(`kubejs:item/harvest_${slot}`)
            .maxDamage(99999)
            .rarity('rare');
    });
});
