// server_scripts/kubejs/mechanics/mech_world_ai_rules.js
// Unified KubeJS world rules replacing Epic Siege / Improved Mobs world toggles:
//   AI-17: infectiousZombies (player killed by zombie spawns a zombie at death pos)
//   AI-18: allowSleep = false (blocks skipping night via beds; still allows setting spawn)
//   AI-19: hardcoreDayCycle = 8 (marks every 8th day as a hardcore blood-moon day)
//   AI-20: resistanceCooldown = 200t (10s damage immunity after respawn / large teleport)
//   AI-21: bossKillModifier (+0.1x HP/DMG per boss kill, cap 3.0x, no heal on chunk reload)
// Rhino/ES5 syntax only (KubeJS 1.20.1).

(function () {
    var UUID = Java.loadClass('java.util.UUID');
    var AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    var Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
    var Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    var Monster = Java.loadClass('net.minecraft.world.entity.monster.Monster');
    var BlockTags = Java.loadClass('net.minecraft.tags.BlockTags');

    var RESIST_TICKS = 200; // 10s
    var HARDCORE_CYCLE = 8;
    var BOSS_MOD_STEP = 0.1;
    var BOSS_MOD_CAP = 3.0;
    var KEY_BOSS_MOD = 'hs_boss_kill_modifier';
    var KEY_MOB_INIT = 'hs_boss_mod_init';
    var KEY_RESIST_UNTIL = 'hs_resist_until';
    var KEY_LAST_DAY = 'hs_last_checked_day';
    var KEY_HARDCORE_DAY = 'hs_hardcore_day_active';
    var UUID_HP = UUID.fromString('e5000001-2222-3333-4444-000000000001');
    var UUID_DMG = UUID.fromString('e5000001-2222-3333-4444-000000000002');

    var ZOMBIE_TYPES = {
        'minecraft:zombie': true,
        'minecraft:husk': true,
        'minecraft:drowned': true,
        'minecraft:zombie_villager': true,
        'minecraft:zombified_piglin': true
    };

    var BOSS_IDS = {
        'minecraft:ender_dragon': true,
        'minecraft:wither': true,
        'minecraft:warden': true,
        'epicfight_leonidas:leonidas': true,
        'epicfight_arachne:arachne': true,
        'epic_mobs:frost_knight_reborn': true,
        'epic_mobs:black_hat': true,
        'epic_mobs:infernal_fight': true,
        'epic_mobs:frost_marshall_fight': true,
        'epic_mobs:tech_knight': true,
        'epic_mobs:bronzer': true,
        'epic_mobs:frost_knight': true,
        'epic_mobs:phoenix_fight': true,
        'epic_mobs:the_knight': true,
        'epic_mobs:karin': true
    };

    function gameTicks(lv) {
        return Number(typeof lv.getTime === 'function' ? lv.getTime() : lv.m_46467_());
    }

    function isBossEntity(entity) {
        var id = String(entity.getType());
        if (BOSS_IDS[id]) return true;
        return id.indexOf('efnbossesvjakr:') === 0 && id.indexOf('vanguard') < 0 && id.indexOf('captain') < 0;
    }

    function getBossModifier(server) {
        var pd = server.persistentData;
        var m = pd.contains(KEY_BOSS_MOD) ? Number(pd.getDouble(KEY_BOSS_MOD)) : 1.0;
        if (isNaN(m) || m < 1.0) m = 1.0;
        return Math.min(BOSS_MOD_CAP, Math.round(m * 1000) / 1000);
    }

    function applyBossModifierToMob(mob, server, preserveHealth) {
        if (!mob || !(mob instanceof Monster)) return;
        var tags = mob.getTags();
        if (tags.contains('squad_ally') || String(mob.getType()).indexOf('easy_npc:') === 0) return;
        if (isBossEntity(mob)) return;

        var mult = getBossModifier(server);
        if (mult <= 1.0001) return;
        var bonus = mult - 1.0;

        var hpAttr = mob.getAttribute(Attributes.MAX_HEALTH);
        var dmgAttr = mob.getAttribute(Attributes.ATTACK_DAMAGE);
        var pd = mob.getPersistentData();
        var alreadyInit = pd.getBoolean(KEY_MOB_INIT);

        if (hpAttr != null) {
            var oldHp = mob.getHealth();
            var oldMax = mob.getMaxHealth();
            hpAttr.removeModifier(UUID_HP);
            hpAttr.addTransientModifier(new AttributeModifier(UUID_HP, 'HS BossKill HP', bonus, Operation.MULTIPLY_BASE));
            // Preserve injury even for pre-patch mobs missing KEY_MOB_INIT!
            if (alreadyInit || preserveHealth || oldHp < oldMax - 0.01) {
                mob.setHealth(Math.min(mob.getMaxHealth(), oldHp));
            } else {
                mob.setHealth(mob.getMaxHealth());
            }
        }
        if (dmgAttr != null) {
            dmgAttr.removeModifier(UUID_DMG);
            dmgAttr.addTransientModifier(new AttributeModifier(UUID_DMG, 'HS BossKill DMG', bonus, Operation.MULTIPLY_BASE));
        }
        pd.putBoolean(KEY_MOB_INIT, true);
    }

    function getDayTicks(lv) {
        if (typeof lv.dayTime === 'function') return Number(lv.dayTime());
        if (typeof lv.getDayTime === 'function') return Number(lv.getDayTime());
        return Number(lv.m_46468_());
    }

    function checkHardcoreDay(server) {
        var lv = server.overworld();
        var dayTime = getDayTicks(lv);
        var day = Math.floor(dayTime / 24000);
        var pd = server.persistentData;
        var isHardcore = (day > 0) && (day % HARDCORE_CYCLE === 0);
        pd.putBoolean(KEY_HARDCORE_DAY, isHardcore);
        if (!pd.contains(KEY_LAST_DAY) || pd.getInt(KEY_LAST_DAY) !== day) {
            pd.putInt(KEY_LAST_DAY, day);
            if (isHardcore) {
                server.tell(Text.of('§4[Hearth & Steel] §cNgày Ác Mộng #' + day + ' — Quái vật trở nên hung hãn hơn!'));
            }
        }
        return { day: day, active: isHardcore };
    }

    // Export for headless tests
    global.WorldAiRules = {
        RESIST_TICKS: RESIST_TICKS,
        HARDCORE_CYCLE: HARDCORE_CYCLE,
        BOSS_MOD_STEP: BOSS_MOD_STEP,
        BOSS_MOD_CAP: BOSS_MOD_CAP,
        getBossModifier: getBossModifier,
        applyBossModifierToMob: applyBossModifierToMob,
        checkHardcoreDay: checkHardcoreDay,
        grantResistCooldown: function (player) {
            var now = gameTicks(player.level);
            player.getPersistentData().putLong(KEY_RESIST_UNTIL, now + RESIST_TICKS);
        },
        isResistActive: function (player) {
            var now = gameTicks(player.level);
            return now < Number(player.getPersistentData().getLong(KEY_RESIST_UNTIL));
        },
        incrementBossModifier: function (server) {
            var next = Math.min(BOSS_MOD_CAP, Math.round((getBossModifier(server) + BOSS_MOD_STEP) * 1000) / 1000);
            server.persistentData.putDouble(KEY_BOSS_MOD, next);
            return next;
        }
    };

    // AI-18: Disallow skipping night via beds (avoid ambiguous BlockState.is(TagKey) in Rhino)
    BlockEvents.rightClicked(function (event) {
        if (event.level.isClientSide()) return;
        var block = event.block;
        if (!block) return;
        var bid = String(block.id);
        if (bid.indexOf('_bed') < 0) return;
        var dayTime = getDayTicks(event.level) % 24000;
        if (dayTime < 0) dayTime += 24000;
        var isNight = dayTime >= 12542 && dayTime <= 23459;
        if (isNight || event.level.isThundering()) {
            var p = event.player;
            if (p && p.setRespawnPosition) {
                try {
                    var dimKey = event.level.minecraftLevel ? event.level.minecraftLevel.dimension() : event.level.dimensionKey;
                    var yaw = (typeof p.getYRot === 'function') ? Number(p.getYRot()) : Number(p.yaw || 0);
                    p.setRespawnPosition(dimKey, block.pos, yaw, false, true);
                } catch (err) {
                    console.error('[WorldAiRules] setRespawnPosition failed: ' + err);
                }
            }
            if (p) p.tell(Text.of('§cKhông thể ngủ qua đêm! §7(Đã đặt điểm hồi sinh.)'));
            event.cancel();
        }
    });

    // AI-20: Temporary damage immunity after respawn
    PlayerEvents.respawned(function (event) {
        var p = event.player;
        if (!p || p.level.isClientSide()) return;
        global.WorldAiRules.grantResistCooldown(p);
    });

    EntityEvents.hurt(function (event) {
        var e = event.entity;
        if (!e || e.level.isClientSide() || !e.isPlayer()) return;
        if (global.WorldAiRules.isResistActive(e)) {
            event.cancel();
        }
    });

    // AI-17 (infectiousZombies) & AI-21 (bossKillModifier)
    EntityEvents.death(function (event) {
        var target = event.entity;
        if (!target || target.level.isClientSide()) return;
        var server = target.level.server;
        var source = event.source;

        // AI-21: Boss kill increases global multiplier by +0.1 (cap 3.0x)
        if (isBossEntity(target) && server) {
            var next = global.WorldAiRules.incrementBossModifier(server);
            server.tell(Text.of('§5[Boss Hạ Gục] §7Hệ số quái toàn thế giới tăng lên §e' + next.toFixed(1) + '×§7 (trần 3.0×)'));
        }

        // AI-17: Player killed directly by zombie spawns a zombie at death pos (keeps soulbound safe)
        if (target.isPlayer() && source) {
            var attacker = source.getActual ? source.getActual() : source.actual;
            if (attacker && ZOMBIE_TYPES[String(attacker.getType())]) {
                var z = target.level.createEntity('minecraft:zombie');
                if (z) {
                    var pname = String(target.name ? target.name.getString() : target.getName().getString());
                    z.setPos(target.getX(), target.getY(), target.getZ());
                    z.setCustomName(Text.of('§cXác của ' + pname));
                    z.setCustomNameVisible(true);
                    target.level.addFreshEntity(z);
                }
            }
        }
    });

    // AI-21: Apply bossKillModifier on hostile spawn
    EntityEvents.spawned(function (event) {
        var e = event.entity;
        if (!e || e.level.isClientSide() || !(e instanceof Monster)) return;
        var server = e.level.server;
        if (!server) return;
        applyBossModifierToMob(e, server, false);
    });

    // AI-19 & AI-20: Check hardcore day cycle + detect large player teleports (/tp, waystone)
    ServerEvents.tick(function (event) {
        var server = event.server;
        var now = gameTicks(server.overworld());
        if (now % 100 === 0) {
            checkHardcoreDay(server);
        }
        if (now % 10 === 0) {
            var plist = server.getPlayerList().getPlayers();
            for (var i = 0; i < plist.size(); i++) {
                var pl = plist.get(i);
                var pd = pl.getPersistentData();
                var dim = String(pl.level.dimension);
                var px = pl.getX(), py = pl.getY(), pz = pl.getZ();
                if (pd.contains('hs_tp_dim')) {
                    var oldDim = String(pd.getString('hs_tp_dim'));
                    var dx = px - pd.getDouble('hs_tp_x');
                    var dy = py - pd.getDouble('hs_tp_y');
                    var dz = pz - pd.getDouble('hs_tp_z');
                    if (oldDim !== dim || (dx * dx + dy * dy + dz * dz) >= 256.0) { // >= 16 blocks jump
                        global.WorldAiRules.grantResistCooldown(pl);
                    }
                }
                pd.putString('hs_tp_dim', dim);
                pd.putDouble('hs_tp_x', px);
                pd.putDouble('hs_tp_y', py);
                pd.putDouble('hs_tp_z', pz);
            }
        }
    });

    console.info('[WorldAiRules] Loaded AI-17..AI-21 rules (infectiousZombies, noSleep, hardcoreDayCycle=8, resist=200t, bossMod cap=3.0x).');
})();
