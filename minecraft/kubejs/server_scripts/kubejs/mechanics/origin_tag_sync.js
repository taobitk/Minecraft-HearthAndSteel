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
