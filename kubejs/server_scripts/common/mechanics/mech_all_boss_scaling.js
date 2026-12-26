// server_scripts/common/mechanics/mech_all_boss_scaling.js
// -----------------------------------------------------------------
// World-Scope Dynamic Scaling for bosses not covered by epic_mobs /
// arachne / leonidas / warden scaling scripts:
//   - minecraft:ender_dragon: +300 HP, +15 ATK, +10 ARM / kill
//   - minecraft:wither:       +250 HP, +12 ATK, +10 ARM / kill
//   - essence bosses (2):     +200 HP, +10 ATK, +7 ARM  / kill
//   - efnbossesvjakr (all 16 boss phases): +250 HP, +8 ATK, +8 ARM / kill
// Uses AttributeModifier transient modifiers + entity scoreboard tags.
// -----------------------------------------------------------------

(function () {
    const UUID = Java.loadClass('java.util.UUID');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

    const SCALE_HP_UUID = UUID.fromString('c0550002-1111-2222-3333-000000000001');
    const SCALE_ATK_UUID = UUID.fromString('c0550002-1111-2222-3333-000000000002');
    const SCALE_ARM_UUID = UUID.fromString('c0550002-1111-2222-3333-000000000003');

    const BOSS_SCALING = {
        // Vanilla final bosses
        'minecraft:ender_dragon':                { key: 'ender_dragon',         name: 'Ender Dragon',          hp: 300, atk: 15, arm: 10 },
        'minecraft:wither':                      { key: 'wither',               name: 'Wither',                hp: 250, atk: 12, arm: 10 },
        // Essence bosses
        'essence:enlightened_one':               { key: 'enlightened_one',      name: 'Enlightened One',       hp: 200, atk: 10, arm: 7 },
        'essence:withered_slave_knight':         { key: 'withered_slave_knight',name: 'Withered Slave Knight', hp: 200, atk: 10, arm: 7 },
        // efnbossesvjakr main bosses & phases (grouped by character so phases scale together)
        'efnbossesvjakr:sung_jinwoo_phase1':     { key: 'efn_sung_jinwoo',      name: 'Sung Jin-Woo',          hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:sung_jinwoo_phase_2':    { key: 'efn_sung_jinwoo',      name: 'Sung Jin-Woo',          hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:sung_jinwoo_la_phase_2': { key: 'efn_sung_jinwoo',      name: 'Sung Jin-Woo',          hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:raidenphase_1':          { key: 'efn_raiden',           name: 'Raiden',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:raidenphase_2':          { key: 'efn_raiden',           name: 'Raiden',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:raidenphase_3':          { key: 'efn_raiden',           name: 'Raiden',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:raidenphase_3la':        { key: 'efn_raiden',           name: 'Raiden',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:jetstreamsam':           { key: 'efn_jetstreamsam',     name: 'Jetstream Sam',         hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:jetstream_samla':        { key: 'efn_jetstreamsam',     name: 'Jetstream Sam',         hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:vergil_weaker':          { key: 'efn_vergil',           name: 'Vergil',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:vergil_la':              { key: 'efn_vergil',           name: 'Vergil',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:kratos_la':              { key: 'efn_kratos',           name: 'Kratos',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:the_knave':              { key: 'efn_the_knave',        name: 'The Knave',             hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:the_knave_la':           { key: 'efn_the_knave',        name: 'The Knave',             hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:sekiro':                 { key: 'efn_sekiro',           name: 'Sekiro',                hp: 250, atk: 8,  arm: 8 },
        'efnbossesvjakr:souloftheabyss':         { key: 'efn_souloftheabyss',   name: 'Soul of the Abyss',     hp: 250, atk: 8,  arm: 8 }
    };

    const SCALED_TAG = 'all_boss_dynamic_scaled';

    function getEntityId(entity) {
        if (!entity) return '';
        try {
            if (global.MobEquipCore && global.MobEquipCore.getEntityId) {
                return String(global.MobEquipCore.getEntityId(entity));
            }
        } catch (e) {}
        return String(entity.getType());
    }

    function applyBossScale(entity, server) {
        if (!entity || !entity.isLiving() || entity.isPlayer()) return false;
        let id = getEntityId(entity);
        let cfg = BOSS_SCALING[id];
        if (!cfg) return false;

        if (entity.tags.contains(SCALED_TAG)) return false;
        entity.addTag(SCALED_TAG);

        if (!server) server = entity.server || (entity.level ? entity.level.server : null);
        if (!server) return false;

        let kills = server.persistentData.getInt('boss_kills_' + cfg.key);
        if (kills <= 0) return false;

        let bonusHp = kills * cfg.hp;
        let bonusAtk = kills * cfg.atk;
        let bonusArm = kills * cfg.arm;

        let hpAttr = entity.getAttribute('minecraft:generic.max_health');
        if (hpAttr && bonusHp > 0) {
            hpAttr.removeModifier(SCALE_HP_UUID);
            hpAttr.addTransientModifier(new AttributeModifier(SCALE_HP_UUID, 'AllBoss Dynamic Scaling HP', bonusHp, Operation.ADDITION));
            entity.health = hpAttr.getValue();
        }
        let atkAttr = entity.getAttribute('minecraft:generic.attack_damage');
        if (atkAttr && bonusAtk > 0) {
            atkAttr.removeModifier(SCALE_ATK_UUID);
            atkAttr.addTransientModifier(new AttributeModifier(SCALE_ATK_UUID, 'AllBoss Dynamic Scaling ATK', bonusAtk, Operation.ADDITION));
        }
        let armAttr = entity.getAttribute('minecraft:generic.armor');
        if (armAttr && bonusArm > 0) {
            armAttr.removeModifier(SCALE_ARM_UUID);
            armAttr.addTransientModifier(new AttributeModifier(SCALE_ARM_UUID, 'AllBoss Dynamic Scaling ARM', bonusArm, Operation.ADDITION));
        }

        let msg = `§6[Boss Cấp ${kills + 1}] §c§l${cfg.name}§r §eđã xuất hiện! §a(+${bonusHp} HP, +${bonusAtk} ATK, +${bonusArm} Giáp)§r`;
        console.info(`[AllBossScaling] ${msg}`);
        server.tell(Text.of(msg));
        return true;
    }

    global.applyAllBossScale = applyBossScale;
    global.ALL_BOSS_SCALING_MAP = BOSS_SCALING;

    EntityEvents.spawned(event => {
        try {
            applyBossScale(event.entity, event.server);
        } catch (err) {
            console.error('[AllBossScaling] spawned error: ' + err);
        }
    });

    EntityEvents.hurt(event => {
        try {
            applyBossScale(event.entity, event.server);
        } catch (err) {
            console.error('[AllBossScaling] hurt error: ' + err);
        }
    });

    EntityEvents.death(event => {
        try {
            let entity = event.entity;
            if (!entity || !entity.isLiving() || entity.isPlayer()) return;
            let id = getEntityId(entity);
            let cfg = BOSS_SCALING[id];
            if (!cfg) return;

            let server = event.server || entity.server || (entity.level ? entity.level.server : null);
            if (!server) return;

            let killKey = 'boss_kills_' + cfg.key;
            let newKills = server.persistentData.getInt(killKey) + 1;
            server.persistentData.putInt(killKey, newKills);

            let msg = `§a§l[Chiến Tích] §fĐã hạ gục §c${cfg.name}§f! Tổng số lần: §e${newKills}§f. Lần sau đạt §6[Cấp ${newKills + 1}] §a(+${newKills * cfg.hp} HP, +${newKills * cfg.atk} ATK, +${newKills * cfg.arm} Giáp)§f!`;
            console.info(`[AllBossScaling] ${msg}`);
            server.tell(Text.of(msg));
        } catch (err) {
            console.error('[AllBossScaling] death error: ' + err);
        }
    });

    console.info('[AllBossScaling] Loaded dynamic scaling for ' + Object.keys(BOSS_SCALING).length + ' boss entries.');
})();
