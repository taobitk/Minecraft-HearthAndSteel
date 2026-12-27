// server_scripts/kubejs/loot_tables/clear_guard_loot.js
// Removes ALL loot table drops and equipped gear drops from guardvillagers:guard
// so players cannot farm Guard Villagers for progression-breaking armor/weapons.

(function () {
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    const ALL_SLOTS = [
        EquipmentSlot.MAINHAND,
        EquipmentSlot.OFFHAND,
        EquipmentSlot.HEAD,
        EquipmentSlot.CHEST,
        EquipmentSlot.LEGS,
        EquipmentSlot.FEET
    ];

    // 1. Clear loot table drops via LootJS
    if (typeof LootJS !== 'undefined') {
        LootJS.modifiers(event => {
            event.addEntityLootModifier('guardvillagers:guard')
                .removeLoot(Ingredient.all);
        });
    }

    // 2. Also zero all equipment drop chances on spawn/join so held weapons & armor never drop
    EntityEvents.spawned('guardvillagers:guard', event => {
        let ent = event.entity;
        if (!ent || !ent.setDropChance) return;
        for (let i = 0; i < ALL_SLOTS.length; i++) {
            try { ent.setDropChance(ALL_SLOTS[i], 0.0); } catch (ignore) {}
        }
    });

    // 3. Safety net: cancel any remaining drops when a Guard dies
    EntityEvents.drops('guardvillagers:guard', event => {
        event.cancel();
    });

    console.info('[ClearGuardLoot] Disabled all loot and gear drops for guardvillagers:guard.');
})();
