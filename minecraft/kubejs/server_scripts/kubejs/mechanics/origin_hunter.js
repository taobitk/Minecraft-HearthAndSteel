// server_scripts/kubejs/mechanics/origin_hunter.js
// Origin Branch #5: "Thợ Săn" (hearth_steel:tho_san / tag: origin_hunter)
// Converts every hostile mob/boss kill into equivalent small-mob points.
// Every 10 points rolls 1 random unmaxed stat among 6 capped stats:
//   - Max HP:        +1.0 / roll, cap 20.0
//   - Stamina Regen: +0.1 / roll, cap 1.0  (applies both out-of-combat & in-combat)
//   - Attack Speed:  +0.05 / roll, cap 0.5
//   - Attack Damage: +0.25 / roll, cap 20.0
//   - Armor:         +0.5 / roll, cap 5.0
//   - Max Stamina:   +1.0 / roll, cap 15.0
// Command: /thosan to inspect points and stat progress.

(function () {
    const UUID = Java.loadClass('java.util.UUID');
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
    const Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    const EpicFightAttributes = Java.loadClass('yesman.epicfight.world.entity.ai.attribute.EpicFightAttributes');
    const Monster = Java.loadClass('net.minecraft.world.entity.monster.Monster');

    const TAG_HUNTER = 'origin_hunter';
    const DATA_KEY = 'hunter_origin_data';
    const POINTS_PER_ROLL = 10;

    const STATS = [
        {
            key: 'hp',
            label: 'Máu tối đa',
            step: 1.0,
            max: 20.0,
            uuid: UUID.fromString('d5000001-1111-2222-3333-000000000001'),
            getAttr: function () { return Attributes.MAX_HEALTH; }
        },
        {
            key: 'stamina_regen',
            label: 'Hồi thể lực',
            step: 0.1,
            max: 1.0,
            uuid: UUID.fromString('d5000001-1111-2222-3333-000000000002'),
            getAttr: function () { return EpicFightAttributes.STAMINA_REGEN.get(); }
        },
        {
            key: 'atk_speed',
            label: 'Tốc độ đánh',
            step: 0.05,
            max: 0.5,
            uuid: UUID.fromString('d5000001-1111-2222-3333-000000000003'),
            getAttr: function () { return Attributes.ATTACK_SPEED; }
        },
        {
            key: 'atk_dmg',
            label: 'Sát thương',
            step: 0.25,
            max: 20.0,
            uuid: UUID.fromString('d5000001-1111-2222-3333-000000000004'),
            getAttr: function () { return Attributes.ATTACK_DAMAGE; }
        },
        {
            key: 'armor',
            label: 'Giáp',
            step: 0.5,
            max: 5.0,
            uuid: UUID.fromString('d5000001-1111-2222-3333-000000000005'),
            getAttr: function () { return Attributes.ARMOR; }
        },
        {
            key: 'stamina_max',
            label: 'Stamina tối đa',
            step: 1.0,
            max: 15.0,
            uuid: UUID.fromString('d5000001-1111-2222-3333-000000000006'),
            getAttr: function () { return EpicFightAttributes.MAX_STAMINA.get(); }
        }
    ];

    // Excluded non-hostile or utility entities
    const EXCLUDED = {
        'minecraft:iron_golem': true,
        'minecraft:snow_golem': true,
        'minecraft:villager': true,
        'minecraft:wandering_trader': true
    };

    // Fixed kill-point conversion table for configured mobs & bosses (immune to day HP scaling)
    const MOB_POINTS = {
        // Boss Đỉnh / Cuối (>= 1,500 HP base) -> 150 pts
        'minecraft:ender_dragon': 150,
        'minecraft:wither': 150,
        'minecraft:warden': 150,
        'epicfight_leonidas:leonidas': 150,
        'epicfight_arachne:arachne': 150,
        'epic_mobs:frost_knight_reborn': 150,
        'efnbossesvjakr:sung_jinwoo_la_phase_2': 150,
        'efnbossesvjakr:raidenphase_3': 150,
        'efnbossesvjakr:raidenphase_3la': 150,
        'efnbossesvjakr:jetstream_samla': 150,

        // Boss Trung (1,100–1,499 HP base) -> 100 pts
        'epic_mobs:black_hat': 100,
        'epic_mobs:infernal_fight': 100,
        'epic_mobs:frost_marshall_fight': 100,
        'epic_mobs:tech_knight': 100,
        'efnbossesvjakr:kratos_la': 100,
        'efnbossesvjakr:raidenphase_1': 100,
        'efnbossesvjakr:raidenphase_2': 100,
        'efnbossesvjakr:sung_jinwoo_phase_2': 100,
        'efnbossesvjakr:the_knave': 100,
        'efnbossesvjakr:the_knave_la': 100,
        'efnbossesvjakr:vergil_weaker': 100,
        'efnbossesvjakr:vergil_la': 100,
        'efnbossesvjakr:jetstreamsam': 100,

        // Boss Nhẹ (800–1,099 HP base) -> 80 pts
        'epic_mobs:bronzer': 80,
        'epic_mobs:frost_knight': 80,
        'epic_mobs:phoenix_fight': 80,
        'epic_mobs:the_knight': 80,
        'epic_mobs:karin': 80,
        'efnbossesvjakr:sekiro': 80,
        'efnbossesvjakr:souloftheabyss': 80,
        'efnbossesvjakr:sung_jinwoo_phase1': 80,
        'essence:enlightened_one': 80,
        'essence:withered_slave_knight': 80,

        // Mini-boss (300–799 HP base) -> 40 pts
        'minecraft:elder_guardian': 40,
        'illagerinvasion:invoker': 40,

        // Tinh anh (100–299 HP base) -> 15 pts
        'minecraft:ravager': 15,
        'minecraft:hoglin': 15,
        'illagerinvasion:inquisitor': 15,
        'takesapillage:clay_golem': 15,
        'epic_mobs:frostsentinel': 15,
        'epic_mobs:frostgeneral': 15,
        'epic_mobs:hypo_fight': 15,
        'epic_mobs:mutant': 15,
        'efnbossesvjakr:thevanguardblackhand': 15,
        'efnbossesvjakr:captain_vangaurd': 15,

        // Tầm trung (50–99 HP base) -> 5 pts
        'minecraft:wither_skeleton': 5,
        'minecraft:piglin_brute': 5,
        'minecraft:zoglin': 5,
        'illagerinvasion:necromancer': 5,
        'takesapillage:legioner': 5,
        'unique_mobs:armored_zombie': 5,
        'unique_mobs:blossom_skeleton': 5,
        'unique_mobs:ender_skeleton': 5
    };

    function getData(player) {
        let pd = player.persistentData || player.getPersistentData();
        if (!pd.contains(DATA_KEY, 10)) {
            pd.put(DATA_KEY, new CompoundTag());
        }
        return pd.getCompound(DATA_KEY);
    }

    function getStatValue(data, st) {
        let v = Number(data.getDouble(st.key));
        if (isNaN(v) || v < 0) v = 0;
        return Math.min(st.max, Math.round(v * 1000) / 1000);
    }

    function isAllMaxed(data) {
        for (let i = 0; i < STATS.length; i++) {
            if (getStatValue(data, STATS[i]) + 0.0001 < STATS[i].max) return false;
        }
        return true;
    }

    function applyModifiers(player) {
        if (!player) return;
        let isHunter = player.tags.contains(TAG_HUNTER);
        let data = getData(player);
        for (let i = 0; i < STATS.length; i++) {
            let st = STATS[i];
            let attrObj = st.getAttr();
            if (!attrObj) continue;
            let inst = player.getAttribute(attrObj);
            if (!inst) continue;
            inst.removeModifier(st.uuid);
            if (isHunter) {
                let val = getStatValue(data, st);
                if (val > 0.0001) {
                    inst.addTransientModifier(new AttributeModifier(st.uuid, 'Hunter Origin ' + st.key, val, Operation.ADDITION));
                }
            }
        }
        if (player.getHealth() > player.getMaxHealth()) {
            player.setHealth(player.getMaxHealth());
        }
    }

    function pointsForEntity(entity) {
        if (!entity || !entity.isLiving() || entity.isPlayer()) return 0;
        if (entity.tags && entity.tags.contains('squad_ally')) return 0;
        let id = String(entity.getType());
        if (EXCLUDED[id]) return 0;
        if (MOB_POINTS[id] !== undefined) return MOB_POINTS[id];

        // Ignore peaceful creatures (animals, water creatures, ambient bats).
        // All non-Monster bosses (ender_dragon, hoglin, etc.) are explicitly listed in MOB_POINTS above.
        if (!(entity instanceof Monster)) return 0;

        // Unlisted monster fallback based on max HP (capped safely)
        let hp = Number(entity.getMaxHealth());
        if (hp >= 1500) return 150;
        if (hp >= 1100) return 100;
        if (hp >= 800) return 80;
        if (hp >= 300) return 40;
        if (hp >= 100) return 15;
        if (hp >= 50) return 5;
        return 1;
    }

    function rollRandomStat(player, data) {
        let pool = [];
        for (let i = 0; i < STATS.length; i++) {
            let st = STATS[i];
            if (getStatValue(data, st) + 0.0001 < st.max) pool.push(st);
        }
        if (pool.length === 0) return null;
        let pick = pool[Math.floor(Math.random() * pool.length)];
        let nextVal = Math.min(pick.max, Math.round((getStatValue(data, pick) + pick.step) * 1000) / 1000);
        data.putDouble(pick.key, nextVal);
        return { stat: pick, value: nextVal, maxed: nextVal + 0.0001 >= pick.max };
    }

    function addPoints(player, pts) {
        if (!player || pts <= 0) return [];
        let data = getData(player);
        let curPts = data.getInt('points') + pts;
        let totalKillsPts = data.getInt('total_points') + pts;
        data.putInt('total_points', totalKillsPts);

        let gained = [];
        while (curPts >= POINTS_PER_ROLL && !isAllMaxed(data)) {
            curPts -= POINTS_PER_ROLL;
            let res = rollRandomStat(player, data);
            if (!res) break;
            gained.push(res);
        }
        if (isAllMaxed(data)) curPts = 0;
        data.putInt('points', curPts);
        applyModifiers(player);

        for (let i = 0; i < gained.length; i++) {
            let g = gained[i];
            let maxNote = g.maxed ? ' §6[MAX!]' : '';
            player.tell(Text.of('§6✦ [Thợ Săn] §a+' + g.stat.step + ' ' + g.stat.label
                + ' §7(' + g.value + '/' + g.stat.max + ')' + maxNote));
        }
        if (gained.length > 0) {
            player.playSound('minecraft:entity.experience_orb.pickup', 0.8, 1.2);
        }
        return gained;
    }

    function formatReport(player) {
        let data = getData(player);
        let isHunter = player.tags.contains(TAG_HUNTER);
        let lines = [];
        lines.push('§6═══ [Thợ Săn' + (isHunter ? ' §aĐang bật§6' : ' §cChưa chọn Origin§6') + '] ═══');
        lines.push('§7Điểm hiện tại: §e' + data.getInt('points') + '§7/' + POINTS_PER_ROLL
            + ' §8(Tổng tích lũy: ' + data.getInt('total_points') + ' điểm)');
        for (let i = 0; i < STATS.length; i++) {
            let st = STATS[i];
            let v = getStatValue(data, st);
            let done = v + 0.0001 >= st.max;
            lines.push((done ? '§6✔ ' : '§7• ') + st.label + ': §f' + v + '§7/' + st.max + (done ? ' §6[MAX]' : ''));
        }
        return lines;
    }

    // Export for headless tests
    global.HunterOrigin = {
        STATS: STATS,
        MOB_POINTS: MOB_POINTS,
        POINTS_PER_ROLL: POINTS_PER_ROLL,
        addPoints: addPoints,
        applyModifiers: applyModifiers,
        getData: getData,
        isAllMaxed: isAllMaxed,
        pointsForEntity: pointsForEntity
    };

    EntityEvents.death(event => {
        let target = event.entity;
        if (!target || target.level.isClientSide()) return;
        let source = event.source;
        if (!source) return;
        let killer = source.getActual ? source.getActual() : source.actual;
        if (!killer || !killer.isPlayer()) killer = source.player;
        if (!killer || !killer.isPlayer()) return;
        if (!killer.tags.contains(TAG_HUNTER)) return;

        let pts = pointsForEntity(target);
        if (pts > 0) addPoints(killer, pts);
    });

    PlayerEvents.loggedIn(event => {
        applyModifiers(event.player);
    });

    PlayerEvents.respawned(event => {
        applyModifiers(event.player);
    });

    ServerEvents.commandRegistry(event => {
        const { commands: Commands } = event;
        event.register(
            Commands.literal('thosan')
                .executes(ctx => {
                    let player = ctx.source.playerOrException;
                    let lines = formatReport(player);
                    for (let i = 0; i < lines.length; i++) {
                        player.tell(Text.of(lines[i]));
                    }
                    return 1;
                })
        );
    });

    console.info('[HunterOrigin] Loaded Origin #5 (Thợ Săn) with ' + Object.keys(MOB_POINTS).length + ' mapped mobs/bosses.');
})();
