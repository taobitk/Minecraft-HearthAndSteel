// server_scripts/minecraft/mechanics/world/mech_remove_structure_armor_stands.js
// Removes structure-generated Armor Stands (and their free armor sets) across the map
// while keeping:
//   - Player-placed Armor Stands (tagged 'player_placed_stand' when placed via right-click).
//   - Invisible / Marker Armor Stands used by mods or tests.

(function () {
    var PLAYER_TAG = 'player_placed_stand';
    var PLACE_WINDOW_TICKS = 6;
    var PLACE_RADIUS_SQ = 36.0; // within 6 blocks of the player who right-clicked
    var recentPlacements = [];

    function prunePlacements(nowTick) {
        var kept = [];
        for (var i = 0; i < recentPlacements.length; i++) {
            var rec = recentPlacements[i];
            if (nowTick >= rec.tick && (nowTick - rec.tick) <= PLACE_WINDOW_TICKS) {
                kept.push(rec);
            }
        }
        recentPlacements = kept;
    }

    function isRecentPlayerPlacement(dim, x, y, z, nowTick) {
        prunePlacements(nowTick);
        for (var i = 0; i < recentPlacements.length; i++) {
            var rec = recentPlacements[i];
            if (rec.dim !== dim) continue;
            var dx = x - rec.x;
            var dy = y - rec.y;
            var dz = z - rec.z;
            if ((dx * dx + dy * dy + dz * dz) <= PLACE_RADIUS_SQ) {
                return true;
            }
        }
        return false;
    }

    function hasAnyEquipment(entity) {
        try {
            var it = entity.getAllSlots().iterator();
            while (it.hasNext()) {
                var st = it.next();
                if (st && !st.isEmpty()) return true;
            }
        } catch (err) {
            try {
                var nbt = entity.nbt;
                if (nbt) {
                    var armor = nbt.getList('ArmorItems', 10);
                    for (var i = 0; i < armor.size(); i++) {
                        if (!armor.getCompound(i).isEmpty()) return true;
                    }
                    var hand = nbt.getList('HandItems', 10);
                    for (var j = 0; j < hand.size(); j++) {
                        if (!hand.getCompound(j).isEmpty()) return true;
                    }
                }
            } catch (ignored) {}
        }
        return false;
    }

    function isProtectedStand(entity) {
        var tags = entity.getTags();
        if (tags.contains(PLAYER_TAG)) return true;
        if (tags.contains('sp_fixture') || tags.contains('squad_player')) return true;
        try {
            if (entity.isInvisible && entity.isInvisible()) return true;
            if (entity.isMarker && entity.isMarker()) return true;
        } catch (ignored) {}
        try {
            var nbt = entity.nbt;
            if (nbt && (nbt.getBoolean('Marker') || nbt.getBoolean('Invisible'))) return true;
        } catch (ignored) {}
        return false;
    }

    // Track when a player right-clicks to place an armor stand
    function recordPlacement(player, level) {
        if (!player || !level || level.clientSide) return;
        var bp = player.blockPosition();
        var nowTick = Number(level.gameTime);
        prunePlacements(nowTick);
        recentPlacements.push({
            dim: String(level.dimension),
            x: Number(bp.getX()) + 0.5,
            y: Number(bp.getY()) + 0.5,
            z: Number(bp.getZ()) + 0.5,
            tick: nowTick
        });
    }

    ItemEvents.rightClicked('minecraft:armor_stand', function (event) {
        recordPlacement(event.player, event.level);
    });

    BlockEvents.rightClicked(function (event) {
        if (!event.item || String(event.item.id) !== 'minecraft:armor_stand') return;
        recordPlacement(event.player, event.level);
    });

    // Also tag armor stands placed near a player when no direct event caught it? No — only tag when a player actually used an armor stand item!
    EntityEvents.spawned('minecraft:armor_stand', function (event) {
        var level = event.level;
        if (!level || level.clientSide) return;
        var entity = event.entity;
        if (!entity) return;

        if (isProtectedStand(entity)) return;

        var dim = String(level.dimension);
        var nowTick = Number(level.gameTime);
        if (!hasAnyEquipment(entity) && isRecentPlayerPlacement(dim, entity.getX(), entity.getY(), entity.getZ(), nowTick)) {
            entity.addTag(PLAYER_TAG);
            return;
        }

        // Remove structure-generated armor stand cleanly (no dropped items).
        // Must cancel EntityJoinLevelEvent (not only discard()) because Forge fires
        // EntityEvents.spawned before attaching the entity's level callback.
        try {
            entity.discard();
        } catch (ignored) {}
        event.cancel();
    });

    console.info('[WorldCleanup] Active: removes structure-generated minecraft:armor_stand (keeps player-placed & invisible/marker stands).');
})();
