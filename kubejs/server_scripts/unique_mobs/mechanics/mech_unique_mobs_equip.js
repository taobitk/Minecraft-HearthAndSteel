// File: kubejs/server_scripts/unique_mobs/mechanics/mech_unique_mobs_equip.js
// Unique Mobs zombie & skeleton equipment profiles (delegates rates to global.MobEquipCore).

(function () {
    const ZOMBIE_PROFILE = { bowChance: 0.0, tntOffhandChance: 0.05, helmet: true };
    const SKELETON_PROFILE = { bowChance: 0.10, tntOffhandChance: 0.0, helmet: true };
    const RANGED_SPECIALIST_PROFILE = { bowChance: 1.0, tntOffhandChance: 0.0, helmet: true };

    const UNIQUE_MOBS_PROFILES = {
        // Zombies (10)
        'unique_mobs:sprinter_zombie': ZOMBIE_PROFILE,
        'unique_mobs:armored_zombie': ZOMBIE_PROFILE,
        'unique_mobs:venomous_zombie': ZOMBIE_PROFILE,
        'unique_mobs:plague_zombie': ZOMBIE_PROFILE,
        'unique_mobs:builder_zombie': ZOMBIE_PROFILE,
        'unique_mobs:frozen_zombie': ZOMBIE_PROFILE,
        'unique_mobs:infernal_zombie': ZOMBIE_PROFILE,
        'unique_mobs:wither_zombie': ZOMBIE_PROFILE,
        'unique_mobs:ender_zombie': ZOMBIE_PROFILE,
        'unique_mobs:blossom_zombie': ZOMBIE_PROFILE,
        // Skeletons (6)
        'unique_mobs:multishot_skeleton': RANGED_SPECIALIST_PROFILE,
        'unique_mobs:sniper_skeleton': RANGED_SPECIALIST_PROFILE,
        'unique_mobs:poison_skeleton': SKELETON_PROFILE,
        'unique_mobs:ember_skeleton': SKELETON_PROFILE,
        'unique_mobs:ender_skeleton': SKELETON_PROFILE,
        'unique_mobs:blossom_skeleton': SKELETON_PROFILE
    };

    EntityEvents.spawned(event => {
        try {
            let entity = event.entity;
            if (!entity || !global.MobEquipCore) return;
            let eType = global.MobEquipCore.getEntityId(entity);
            let profile = UNIQUE_MOBS_PROFILES[eType];
            if (profile) {
                global.MobEquipCore.equip(entity, event.level, profile);
            }
        } catch (err) { console.error('[MobEquip:unique_mobs] ' + err); }
    });
})();
