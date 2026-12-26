// priority: 100
// File: kubejs/server_scripts/kubejs/mechanics/mob_equip_core.js
// Single source of truth for day-scaled mob weapon & helmet equipment.
// Called by per-mod scripts:
//   - minecraft/mechanics/mobs/mech_mob_equip_toys.js
//   - unique_mobs/mechanics/mech_unique_mobs_equip.js
//   - variantsandventures/mechanics/mech_variants_equip.js

(function () {
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');

    // Tier weight tables by in-game day. Each list's weights sum to 100.
    // Diamond & Netherite are introduced starting Day 16 and ramp up at Day 31+.
    const SWORD_TIERS_BY_DAY = [
        {
            maxDay: 5,
            weights: [
                { tier: 'wooden', w: 45 },
                { tier: 'stone', w: 35 },
                { tier: 'iron', w: 15 },
                { tier: 'golden', w: 5 }
            ]
        },
        {
            maxDay: 15,
            weights: [
                { tier: 'wooden', w: 20 },
                { tier: 'stone', w: 35 },
                { tier: 'iron', w: 30 },
                { tier: 'golden', w: 15 }
            ]
        },
        {
            maxDay: 30,
            weights: [
                { tier: 'wooden', w: 5 },
                { tier: 'stone', w: 20 },
                { tier: 'iron', w: 40 },
                { tier: 'golden', w: 15 },
                { tier: 'diamond', w: 17 },
                { tier: 'netherite', w: 3 }
            ]
        },
        {
            maxDay: Infinity,
            weights: [
                { tier: 'stone', w: 10 },
                { tier: 'iron', w: 35 },
                { tier: 'golden', w: 10 },
                { tier: 'diamond', w: 30 },
                { tier: 'netherite', w: 15 }
            ]
        }
    ];

    const HELMET_TIERS_BY_DAY = [
        {
            maxDay: 5,
            weights: [
                { tier: 'leather', w: 45 },
                { tier: 'chainmail', w: 35 },
                { tier: 'iron', w: 15 },
                { tier: 'golden', w: 5 }
            ]
        },
        {
            maxDay: 15,
            weights: [
                { tier: 'leather', w: 20 },
                { tier: 'chainmail', w: 35 },
                { tier: 'iron', w: 30 },
                { tier: 'golden', w: 15 }
            ]
        },
        {
            maxDay: 30,
            weights: [
                { tier: 'leather', w: 5 },
                { tier: 'chainmail', w: 20 },
                { tier: 'iron', w: 40 },
                { tier: 'golden', w: 15 },
                { tier: 'diamond', w: 17 },
                { tier: 'netherite', w: 3 }
            ]
        },
        {
            maxDay: Infinity,
            weights: [
                { tier: 'chainmail', w: 10 },
                { tier: 'iron', w: 35 },
                { tier: 'golden', w: 10 },
                { tier: 'diamond', w: 30 },
                { tier: 'netherite', w: 15 }
            ]
        }
    ];

    function pickWeighted(table, day) {
        let bucket = table[table.length - 1];
        for (let i = 0; i < table.length; i++) {
            if (day <= table[i].maxDay) {
                bucket = table[i];
                break;
            }
        }
        let total = 0;
        for (let i = 0; i < bucket.weights.length; i++) {
            total += bucket.weights[i].w;
        }
        let r = Math.random() * total;
        let acc = 0;
        for (let i = 0; i < bucket.weights.length; i++) {
            acc += bucket.weights[i].w;
            if (r < acc) return bucket.weights[i].tier;
        }
        return bucket.weights[0].tier;
    }

    function getEntityId(entity) {
        if (!entity) return '';
        let s = String(entity.type);
        if (s.indexOf('entity.') === 0) {
            s = s.substring(7);
            let dot = s.indexOf('.');
            if (dot !== -1) {
                s = s.substring(0, dot) + ':' + s.substring(dot + 1);
            }
        }
        return s;
    }

    function applyEquipment(entity, level, profile) {
        if (!entity || !entity.alive || !profile) return;
        let pData = entity.persistentData;
        if (!pData || pData.getBoolean('equipped_toys')) return;

        let day = 0;
        if (level) {
            let dt = (typeof level.dayTime === 'function') ? level.dayTime() : level.dayTime;
            day = Math.floor(Number(dt) / 24000);
        }
        if (isNaN(day) || day < 0) day = 0;

        let bowChance = profile.bowChance || 0;
        let tntChance = profile.tntOffhandChance || 0;
        let currentMainId = entity.mainHandItem ? String(entity.mainHandItem.id) : 'minecraft:air';

        // Preserve Epic Siege Mod digger pickaxe (5% chance)
        let keepPickaxe = (currentMainId === 'minecraft:iron_pickaxe');

        if (!keepPickaxe) {
            if (bowChance > 0 && Math.random() < bowChance) {
                entity.setItemSlot(EquipmentSlot.MAINHAND, Item.of('minecraft:bow'));
                entity.setDropChance(EquipmentSlot.MAINHAND, 0.0);
                entity.setItemSlot(EquipmentSlot.OFFHAND, Item.of('minecraft:arrow'));
                entity.setDropChance(EquipmentSlot.OFFHAND, 0.0);
            } else {
                let swordTier = pickWeighted(SWORD_TIERS_BY_DAY, day);
                entity.setItemSlot(EquipmentSlot.MAINHAND, Item.of('minecraft:' + swordTier + '_sword'));
                entity.setDropChance(EquipmentSlot.MAINHAND, 0.0);

                if (tntChance > 0 && Math.random() < tntChance) {
                    entity.setItemSlot(EquipmentSlot.OFFHAND, Item.of('minecraft:tnt'));
                    entity.setDropChance(EquipmentSlot.OFFHAND, 0.0);
                }
            }
        }

        if (profile.helmet !== false) {
            let helmetTier = pickWeighted(HELMET_TIERS_BY_DAY, day);
            entity.setItemSlot(EquipmentSlot.HEAD, Item.of('minecraft:' + helmetTier + '_helmet'));
            entity.setDropChance(EquipmentSlot.HEAD, 0.0);
        }

        pData.putBoolean('equipped_toys', true);
    }

    /**
     * Equip a mob once after spawn finalization (1-tick delay so EntityJoinLevelEvent
     * & /summon NBT loading / Epic Siege digger assignment have finished).
     */
    function equip(entity, level, profile) {
        if (!entity || !profile) return;
        let server = entity.server || (level && level.server);
        if (server && typeof server.scheduleInTicks === 'function') {
            server.scheduleInTicks(1, () => {
                try {
                    applyEquipment(entity, level, profile);
                } catch (err) {
                    console.info('[MobEquipCore] ERROR: ' + err);
                }
            });
        } else {
            try {
                applyEquipment(entity, level, profile);
            } catch (err) {
                console.info('[MobEquipCore] ERROR: ' + err);
            }
        }
    }

    global.MobEquipCore = {
        SWORD_TIERS_BY_DAY: SWORD_TIERS_BY_DAY,
        HELMET_TIERS_BY_DAY: HELMET_TIERS_BY_DAY,
        getEntityId: getEntityId,
        pickWeighted: pickWeighted,
        equip: equip
    };
})();
