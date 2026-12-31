// server_scripts/kubejs/mechanics/origin_tag_sync.js
// -----------------------------------------------------------------
// Authoritative sync from Origins Forge capability (IOriginContainer)
// to player scoreboard tags (origin_s1, origin_s2, origin_s3,
// origin_shield, origin_hunter).
// Fixes Origins Forge 1.20.1 where action_on_callback execute_command
// silently fails to apply tags when choosing an origin in singleplayer.
// -----------------------------------------------------------------

(function () {
    const IOriginContainer = Java.loadClass('io.github.edwinmindcraft.origins.api.capabilities.IOriginContainer');
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    const FLAG_ORIGIN_IRON_ARMOR = 'origin_iron_armor_given';

    const ORIGIN_TO_TAG = {
        'hearth_steel:quan_doan': 'origin_s1',
        'hearth_steel:tinh_nhue': 'origin_s2',
        'hearth_steel:doc_co':    'origin_s3',
        'hearth_steel:khien_anh': 'origin_shield',
        'hearth_steel:tho_san':   'origin_hunter'
    };

    const ALL_ORIGIN_TAGS = ['origin_s1', 'origin_s2', 'origin_s3', 'origin_shield', 'origin_hunter'];

    function syncPlayerOriginTags(player) {
        if (!player || player.level.isClientSide()) return false;
        let container = IOriginContainer.get(player).orElse(null);
        if (!container) return false;

        let map = container.getOrigins();
        if (!map) return false;

        let desiredTag = null;
        let values = map.values();
        let it = values.iterator();
        while (it.hasNext()) {
            let key = it.next();
            if (!key) continue;
            let loc = '';
            if (typeof key.location === 'function') loc = String(key.location());
            else if (typeof key.m_135782_ === 'function') loc = String(key.m_135782_());
            else loc = String(key);
            if (ORIGIN_TO_TAG[loc]) {
                desiredTag = ORIGIN_TO_TAG[loc];
                break;
            }
        }

        let tags = player.getTags();
        let changed = false;

        // If player has an origin from our pack, enforce ONLY its matching tag
        if (desiredTag !== null) {
            for (let i = 0; i < ALL_ORIGIN_TAGS.length; i++) {
                let t = ALL_ORIGIN_TAGS[i];
                if (t === desiredTag) {
                    if (!tags.contains(t)) {
                        player.addTag(t);
                        changed = true;
                        console.info('[OriginTagSync] Added tag ' + t + ' to ' + player.name.string);
                    }
                } else {
                    if (tags.contains(t)) {
                        player.removeTag(t);
                        changed = true;
                        console.info('[OriginTagSync] Removed stale tag ' + t + ' from ' + player.name.string);
                    }
                }
            }
        }

        // Upgrade default leather armor to Soulbound Iron Armor once for Hunter / Shield origins
        if (tags.contains('origin_hunter') || tags.contains('origin_shield')) {
            ensureOriginIronArmor(player);
        }

        // Ensure Hunter starter Uchigatana and stat modifiers sync immediately when Origin is chosen/changed
        if (global.HunterOrigin) {
            if (tags.contains('origin_hunter')) {
                global.HunterOrigin.ensureStarterUchigatana(player);
            }
            if (changed) {
                global.HunterOrigin.applyModifiers(player);
            }
        }
        return changed;
    }

    function ensureOriginIronArmor(player) {
        if (!player) return false;
        let rawPd = player.getPersistentData ? player.getPersistentData() : null;
        let kjsPd = player.persistentData || null;
        let already = (rawPd && rawPd.getBoolean(FLAG_ORIGIN_IRON_ARMOR))
            || (kjsPd && kjsPd.getBoolean(FLAG_ORIGIN_IRON_ARMOR))
            || (player.tags && player.tags.contains(FLAG_ORIGIN_IRON_ARMOR));
        if (already) return false;

        let pieces = [
            [EquipmentSlot.HEAD, 'minecraft:leather_helmet', 'minecraft:iron_helmet'],
            [EquipmentSlot.CHEST, 'minecraft:leather_chestplate', 'minecraft:iron_chestplate'],
            [EquipmentSlot.LEGS, 'minecraft:leather_leggings', 'minecraft:iron_leggings'],
            [EquipmentSlot.FEET, 'minecraft:leather_boots', 'minecraft:iron_boots']
        ];
        for (let i = 0; i < pieces.length; i++) {
            let slot = pieces[i][0];
            let oldId = pieces[i][1];
            let newId = pieces[i][2];
            let ironPiece = Item.of(newId).enchant('soulbound:soulbound', 1);
            let cur = player.getItemBySlot(slot);
            if (cur == null || cur.isEmpty() || String(cur.getId()) === oldId) {
                player.setItemSlot(slot, ironPiece);
            } else if (player.give) {
                player.give(ironPiece);
            } else {
                player.getInventory().add(ironPiece);
            }
        }
        if (rawPd) rawPd.putBoolean(FLAG_ORIGIN_IRON_ARMOR, true);
        if (kjsPd) kjsPd.putBoolean(FLAG_ORIGIN_IRON_ARMOR, true);
        if (player.addTag) player.addTag(FLAG_ORIGIN_IRON_ARMOR);
        console.info('[OriginTagSync] Upgraded starter armor to Soulbound Iron Armor for ' + player.name.string);
        return true;
    }

    global.ensureOriginIronArmor = ensureOriginIronArmor;

    global.syncPlayerOriginTags = syncPlayerOriginTags;

    PlayerEvents.loggedIn(event => {
        try {
            syncPlayerOriginTags(event.player);
        } catch (err) {
            console.error('[OriginTagSync] Error on loggedIn: ' + err);
        }
    });

    PlayerEvents.respawned(event => {
        try {
            syncPlayerOriginTags(event.player);
        } catch (err) {
            console.error('[OriginTagSync] Error on respawned: ' + err);
        }
    });

    PlayerEvents.tick(event => {
        let p = event.player;
        if (!p || p.level.isClientSide()) return;
        if (p.age % 20 !== 0) return;
        try {
            syncPlayerOriginTags(p);
        } catch (err) {
            console.error('[OriginTagSync] Error on tick: ' + err);
        }
    });

    console.info('[OriginTagSync] Loaded authoritative Origins->Tag sync for 5 hearth_steel origins.');
})();
