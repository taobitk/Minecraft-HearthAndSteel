// priority: 100
// File: kubejs/server_scripts/kubejs/mechanics/mob_equip_core.js
// Single source of truth for day-scaled mob weapon (9 movesets) & full-set armor equipment.
// Called by per-mod scripts:
//   - minecraft/mechanics/mobs/mech_mob_equip_toys.js
//   - unique_mobs/mechanics/mech_unique_mobs_equip.js
//   - variantsandventures/mechanics/mech_variants_equip.js
// Drop chance is always 0.0 on every equipped slot.
// Existing non-air weapons/armor are always preserved (never overwrites /summon, bosses, or custom kits).

(function () {
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');

    // Day 1-5: low-tier vanilla armor sets only (leather -> golden).
    const LOW_ARMOR_SETS = [
        'minecraft:leather',
        'minecraft:chainmail',
        'minecraft:iron',
        'minecraft:golden'
    ];

    // Day 6+: all non-endgame full 4-piece armor sets across installed mods (equal probability).
    // Explicitly excluded: avaritia:infinity, essence:wither, efn:duskfire, efn:ruinfighter,
    // aquaculture:neptunium, geckolib:gecko_armor, geckolib:wolf_armor.
    const ALL_ARMOR_SETS = [
        'minecraft:leather',
        'minecraft:chainmail',
        'minecraft:iron',
        'minecraft:golden',
        'minecraft:diamond',
        'minecraft:netherite',
        'fantasy_armor:chess_board_knight',
        'fantasy_armor:crucible_knight',
        'fantasy_armor:dark_cover',
        'fantasy_armor:dark_lord',
        'fantasy_armor:dawncrest',
        'fantasy_armor:dead_gladiator',
        'fantasy_armor:dragonslayer',
        'fantasy_armor:eclipse_soldier',
        'fantasy_armor:evening_ghost',
        'fantasy_armor:flesh_of_the_feaster',
        'fantasy_armor:fog_guard',
        'fantasy_armor:forgotten_trace',
        'fantasy_armor:gilded_hunt',
        'fantasy_armor:golden_execution',
        'fantasy_armor:golden_horns',
        'fantasy_armor:grave_sentinel',
        'fantasy_armor:hero',
        'fantasy_armor:lady_maria',
        'fantasy_armor:malenia',
        'fantasy_armor:old_knight',
        'fantasy_armor:ornstein',
        'fantasy_armor:redeemer',
        'fantasy_armor:ronin',
        'fantasy_armor:silver_knight',
        'fantasy_armor:spark_of_dawn',
        'fantasy_armor:sunset_wings',
        'fantasy_armor:thief',
        'fantasy_armor:twinned',
        'fantasy_armor:wandering_wizard',
        'fantasy_armor:wind_worshipper'
    ];

    // 9 Epic Fight / mobs_epicfied movesets (equal probability).
    // Day 1-5: iron tier only (plus fist & uchigatana).
    // Day 6+: iron / diamond / netherite equal probability (plus fist & uchigatana).
    const MOVESET_WEAPONS = [
        { key: 'fist', early: null, late: [null] },
        { key: 'sword', early: 'minecraft:iron_sword', late: ['minecraft:iron_sword', 'minecraft:diamond_sword', 'minecraft:netherite_sword'] },
        { key: 'greatsword', early: 'epicfight:iron_greatsword', late: ['epicfight:iron_greatsword', 'epicfight:diamond_greatsword', 'epicfight:netherite_greatsword'] },
        { key: 'tachi', early: 'epicfight:iron_tachi', late: ['epicfight:iron_tachi', 'epicfight:diamond_tachi', 'epicfight:netherite_tachi'] },
        { key: 'longsword', early: 'epicfight:iron_longsword', late: ['epicfight:iron_longsword', 'epicfight:diamond_longsword', 'epicfight:netherite_longsword'] },
        { key: 'dagger', early: 'epicfight:iron_dagger', late: ['epicfight:iron_dagger', 'epicfight:diamond_dagger', 'epicfight:netherite_dagger'] },
        { key: 'spear', early: 'epicfight:iron_spear', late: ['epicfight:iron_spear', 'epicfight:diamond_spear', 'epicfight:netherite_spear'] },
        { key: 'uchigatana', early: 'epicfight:uchigatana', late: ['epicfight:uchigatana'] },
        { key: 'axe', early: 'minecraft:iron_axe', late: ['minecraft:iron_axe', 'minecraft:diamond_axe', 'minecraft:netherite_axe'] }
    ];

    const ARMOR_SLOTS = [
        { slot: EquipmentSlot.HEAD, suffix: '_helmet' },
        { slot: EquipmentSlot.CHEST, suffix: '_chestplate' },
        { slot: EquipmentSlot.LEGS, suffix: '_leggings' },
        { slot: EquipmentSlot.FEET, suffix: '_boots' }
    ];

    const EXCLUDED_NAMESPACES = {
        tkvm_undead: true,
        easy_npc: true,
        epic_mobs: true,
        guardvillagers: true
    };

    function pickRandom(list) {
        return list[Math.floor(Math.random() * list.length)];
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

    function getCurrentDay(level) {
        let day = 0;
        if (level) {
            let dt = (typeof level.dayTime === 'function') ? level.dayTime() : level.dayTime;
            day = Math.floor(Number(dt) / 24000);
        }
        return (isNaN(day) || day < 0) ? 0 : day;
    }

    function isSlotEmpty(entity, slot) {
        try {
            let st = entity.getItemBySlot(slot);
            if (!st) return true;
            return String(st.id) === 'minecraft:air';
        } catch (e) {
            return true;
        }
    }

    function setZeroDropSlot(entity, slot, itemId) {
        if (!itemId || !Item.exists(itemId)) return false;
        entity.setItemSlot(slot, Item.of(itemId));
        entity.setDropChance(slot, 0.0);
        return true;
    }

    function applyWeapon(entity, day, profile) {
        let bowChance = profile.bowChance || 0;
        let tntChance = profile.tntOffhandChance || 0;
        let currentMainId = entity.mainHandItem ? String(entity.mainHandItem.id) : 'minecraft:air';
        if (currentMainId !== 'minecraft:air') return;

        if (bowChance > 0 && Math.random() < bowChance) {
            setZeroDropSlot(entity, EquipmentSlot.MAINHAND, 'minecraft:bow');
            if (isSlotEmpty(entity, EquipmentSlot.OFFHAND)) {
                setZeroDropSlot(entity, EquipmentSlot.OFFHAND, 'minecraft:arrow');
            }
            return;
        }

        let moveset = pickRandom(MOVESET_WEAPONS);
        let weaponId = (day < 5) ? moveset.early : pickRandom(moveset.late);
        if (weaponId) {
            setZeroDropSlot(entity, EquipmentSlot.MAINHAND, weaponId);
        }

        // Compensate for the 20% offhand-pickaxe zombies so overall TNT offhand rate stays at profile.tntOffhandChance.
        let effectiveTntChance = Math.min(1.0, tntChance / 0.80);
        if (tntChance > 0 && isSlotEmpty(entity, EquipmentSlot.OFFHAND) && Math.random() < effectiveTntChance) {
            setZeroDropSlot(entity, EquipmentSlot.OFFHAND, 'minecraft:tnt');
        }
    }

    function applyArmor(entity, day, profile) {
        if (profile.helmet === false) return;

        // Day 0..4 (Days 1-5): low-tier only, helmet 100%, chest/legs/feet 10% each.
        // Day 5..8 (Days 6-9): all non-endgame sets equal weight, helmet 100%, 50% full set (else 30% per piece).
        // Day 9+   (Day 10+):  all non-endgame sets equal weight, 100% full set (each piece random equal weight).
        let isEarly = (day < 5);
        let pool = isEarly ? LOW_ARMOR_SETS : ALL_ARMOR_SETS;
        let isFullSet = false;
        let pieceChance = 0.10;

        if (day >= 9) {
            isFullSet = true;
        } else if (day >= 5) {
            if (Math.random() < 0.50) {
                isFullSet = true;
            } else {
                pieceChance = 0.30;
            }
        }

        for (let i = 0; i < ARMOR_SLOTS.length; i++) {
            let entry = ARMOR_SLOTS[i];
            if (!isSlotEmpty(entity, entry.slot)) continue;

            let isHead = (entry.slot === EquipmentSlot.HEAD);
            let shouldEquip = isHead || isFullSet || (Math.random() < pieceChance);
            if (!shouldEquip) continue;

            let setBase = pickRandom(pool);
            setZeroDropSlot(entity, entry.slot, setBase + entry.suffix);
        }
    }

    function applyEquipment(entity, level, profile) {
        if (!entity || !entity.alive || !profile) return;
        let pData = entity.persistentData;
        if (!pData || pData.getBoolean('equipped_toys')) return;

        let eId = getEntityId(entity);
        let ns = eId.split(':')[0];
        if (EXCLUDED_NAMESPACES[ns]) return;
        if (entity.tags && entity.tags.contains('squad_ally')) return;

        let day = getCurrentDay(level);
        applyWeapon(entity, day, profile);
        applyArmor(entity, day, profile);
        pData.putBoolean('equipped_toys', true);
    }

    /**
     * Equip a mob once after spawn finalization (1-tick delay so EntityJoinLevelEvent
     * & /summon NBT loading / digger assignment have finished).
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
        LOW_ARMOR_SETS: LOW_ARMOR_SETS,
        ALL_ARMOR_SETS: ALL_ARMOR_SETS,
        MOVESET_WEAPONS: MOVESET_WEAPONS,
        getEntityId: getEntityId,
        getCurrentDay: getCurrentDay,
        equip: equip
    };
})();
