// File: kubejs/server_scripts/variantsandventures/mechanics/mech_variants_equip.js
// Variants & Ventures zombie & skeleton equipment profiles (delegates rates to global.MobEquipCore).

(function () {
    const ZOMBIE_PROFILE = { bowChance: 0.0, tntOffhandChance: 0.05, helmet: true };
    const SKELETON_PROFILE = { bowChance: 0.10, tntOffhandChance: 0.0, helmet: true };

    const VARIANTS_PROFILES = {
        'variantsandventures:thicket': ZOMBIE_PROFILE,
        'variantsandventures:gelid': ZOMBIE_PROFILE,
        'variantsandventures:verdant': SKELETON_PROFILE,
        'variantsandventures:murk': SKELETON_PROFILE
    };

    EntityEvents.spawned(event => {
        try {
            let entity = event.entity;
            if (!entity || !global.MobEquipCore) return;
            let eType = global.MobEquipCore.getEntityId(entity);
            let profile = VARIANTS_PROFILES[eType];
            if (profile) {
                global.MobEquipCore.equip(entity, event.level, profile);
            }
        } catch (err) { console.error('[MobEquip:variantsandventures] ' + err); }
    });
})();
