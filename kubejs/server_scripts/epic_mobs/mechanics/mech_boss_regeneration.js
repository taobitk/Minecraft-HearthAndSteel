// server_scripts/epic_mobs/mechanics/mech_boss_regeneration.js
// -----------------------------------------------------------------
// Hiệu ứng Hồi Phục (Regeneration) vĩnh viễn cho Top 10 Boss & 4 Miniboss mod Epic Mobs
// - Boss sống: dùng minecraft:regeneration potion
// - 3 Boss MobType.UNDEAD (miễn nhiễm potion regen trong Vanilla):
//   chỉ lưu UUID đang hoạt động (KHÔNG quét level.entities) để hồi máu đúng tốc độ, 0 lag!
// -----------------------------------------------------------------

(() => {
    // { uuidString: { tier: 1|2, dim: string } }
    const ACTIVE_UNDEAD_BOSSES = {};

    function getEntityId(entity) {
        if (!entity) return '';
        let raw = '';
        try {
            if (entity.type && entity.type.id) raw = String(entity.type.id);
            else if (entity.typeId) raw = String(entity.typeId);
            else raw = String(entity.type);
        } catch (e) {
            raw = String(entity.type);
        }
        if (raw.startsWith('entity.')) {
            let rest = raw.substring(7);
            let dot = rest.indexOf('.');
            if (dot !== -1) {
                raw = rest.substring(0, dot) + ':' + rest.substring(dot + 1);
            }
        }
        return raw;
    }

    function trackUndead(entity, tier) {
        try {
            let uuid = String(entity.uuid);
            let dim = String(entity.level.dimension);
            ACTIVE_UNDEAD_BOSSES[uuid] = { tier: tier, dim: dim };
        } catch (e) {
            // Safe ignore if level/uuid unavailable during early spawn
        }
    }

    function applyBossBuffs(entity) {
        if (!entity || !entity.isLiving() || entity.isPlayer()) return;
        let entityType = getEntityId(entity);

        // --- Nhóm Undead (miễn nhiễm minecraft:regeneration trong Vanilla) ---
        if (['epic_mobs:frost_knight_reborn', 'epic_mobs:frost_marshall_fight'].includes(entityType)) {
            entity.addTag('epic_boss_tier_2');
            entity.addTag('epic_boss_undead_t2');
            trackUndead(entity, 2);
            return;
        }
        if (entityType === 'epic_mobs:mutant') {
            entity.addTag('epic_boss_tier_1');
            entity.addTag('epic_boss_undead_t1');
            trackUndead(entity, 1);
            return;
        }

        // --- Top 1 - 5 Boss (sống): Nhận Hồi Phục 2 (Regen II) ---
        if (['epic_mobs:infernal_fight', 'epic_mobs:tech_knight', 'epic_mobs:black_hat'].includes(entityType)) {
            entity.addTag('epic_boss_tier_2');
            if (!entity.potionEffects.isActive('minecraft:regeneration')) {
                entity.potionEffects.add('minecraft:regeneration', 2000000000, 1, false, true);
            }
        }

        // --- Top 6 - 10 Boss & 3 Miniboss (sống): Nhận Hồi Phục 1 (Regen I) ---
        if (['epic_mobs:phoenix_fight', 'epic_mobs:karin', 'epic_mobs:bronzer', 'epic_mobs:frost_knight', 'epic_mobs:the_knight', 'epic_mobs:frostsentinel', 'epic_mobs:hypo_fight', 'epic_mobs:frostgeneral'].includes(entityType)) {
            entity.addTag('epic_boss_tier_1');
            if (!entity.potionEffects.isActive('minecraft:regeneration')) {
                entity.potionEffects.add('minecraft:regeneration', 2000000000, 0, false, true);
            }
        }
    }

    EntityEvents.spawned(event => {
        applyBossBuffs(event.entity);
    });

    EntityEvents.hurt(event => {
        applyBossBuffs(event.entity);
    });

    EntityEvents.death(event => {
        try {
            if (event.entity) {
                delete ACTIVE_UNDEAD_BOSSES[String(event.entity.uuid)];
            }
        } catch (e) {}
    });

    // Hồi máu tương đương Regen II (1 HP / 12 tick) & Regen I (1 HP / 50 tick) chỉ cho các UUID đã track
    ServerEvents.tick(event => {
        let t = event.server.tickCount;
        let healT2 = (t % 12 === 0);
        let healT1 = (t % 50 === 0);
        if (!healT2 && !healT1) return;

        let keys = Object.keys(ACTIVE_UNDEAD_BOSSES);
        if (keys.length === 0) return;

        let UUID = Java.loadClass('java.util.UUID');
        for (let i = 0; i < keys.length; i++) {
            let uuidStr = keys[i];
            let entry = ACTIVE_UNDEAD_BOSSES[uuidStr];
            if ((entry.tier === 2 && !healT2) || (entry.tier === 1 && !healT1)) continue;

            try {
                let level = event.server.getLevel(entry.dim);
                if (!level) {
                    delete ACTIVE_UNDEAD_BOSSES[uuidStr];
                    continue;
                }
                let entity = level.getEntity(UUID.fromString(uuidStr));
                if (!entity || !entity.isLiving() || !entity.isAlive()) {
                    delete ACTIVE_UNDEAD_BOSSES[uuidStr];
                    continue;
                }
                if (entity.health < entity.maxHealth) {
                    entity.heal(1.0);
                }
            } catch (e) {
                delete ACTIVE_UNDEAD_BOSSES[uuidStr];
            }
        }
    });
})();
