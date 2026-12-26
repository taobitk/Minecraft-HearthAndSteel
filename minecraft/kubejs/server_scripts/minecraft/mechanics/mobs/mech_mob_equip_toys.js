// File: kubejs/server_scripts/minecraft/mechanics/mobs/mech_mob_equip_toys.js
// Vanilla zombie & skeleton equipment profiles (delegates rates to global.MobEquipCore).
// Note: zombie_horse and skeleton_horse are intentionally excluded.

(function () {
    const ZOMBIE_PROFILE = { bowChance: 0.0, tntOffhandChance: 0.05, helmet: true };
    const SKELETON_PROFILE = { bowChance: 0.10, tntOffhandChance: 0.0, helmet: true };

    const VANILLA_PROFILES = {
        'minecraft:zombie': ZOMBIE_PROFILE,
        'minecraft:husk': ZOMBIE_PROFILE,
        'minecraft:drowned': ZOMBIE_PROFILE,
        'minecraft:zombie_villager': ZOMBIE_PROFILE,
        'minecraft:zombified_piglin': ZOMBIE_PROFILE,
        'minecraft:skeleton': SKELETON_PROFILE,
        'minecraft:stray': SKELETON_PROFILE,
        'minecraft:wither_skeleton': SKELETON_PROFILE
    };

    EntityEvents.spawned(event => {
        try {
            let entity = event.entity;
            if (!entity || !global.MobEquipCore) return;
            let eType = global.MobEquipCore.getEntityId(entity);
            let profile = VANILLA_PROFILES[eType];
            if (profile) {
                global.MobEquipCore.equip(entity, event.level, profile);
            }
        } catch (err) { console.error('[MobEquip:vanilla] ' + err); }
    });
})();
