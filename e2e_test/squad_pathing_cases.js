// Loaded only by run_squad_pathing.py in a disposable Forge server.
(() => {
    const BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    const DoorBlock = Java.loadClass('net.minecraft.world.level.block.DoorBlock');
    const Squad = Java.loadClass('com.newgame.combatai.squad.SquadCoordinator');
    const repetitions = 2;
    const selectedCases = [];

    let tick = 0;
    let run = 0;
    let active = null;
    let finished = false;

    function emit(type, data) {
        data.type = type;
        console.info('[SQUAD_PATH_TEST] ' + JSON.stringify(data));
    }

    function command(server, input) {
        if (server.runCommandSilent(input) < 1) throw new Error('Command failed: ' + input);
    }

    function fill(server, bounds, block) {
        // A vanilla fill returns zero when every position already has the requested state.
        server.runCommandSilent('fill ' + bounds + ' ' + block);
    }

    function door(server, x, y, z, kind) {
        var state = '[facing=east,hinge=left,open=false,powered=false,half=';
        command(server, `setblock ${x} ${y} ${z} minecraft:${kind}_door${state}lower]`);
        command(server, `setblock ${x} ${y + 1} ${z} minecraft:${kind}_door${state}upper]`);
    }

    function summon(server, id, type, x, y, z, nbt) {
        command(server, `summon ${type} ${x} ${y} ${z} {Tags:["sp_fixture","sp_${id}"${nbt.tags}],${nbt.data}}`);
    }

    function npc(server, id, x, y, z) {
        summon(server, id, 'easy_npc:epic_fight_humanoid_raw', x, y, z, {
            tags: ',"squad_ally"',
            data: 'PersistenceRequired:1b,Health:40f,HandItems:[{id:"minecraft:iron_sword",Count:1b},{}]'
        });
    }

    function leader(server, x, y, z) {
        summon(server, 'leader', 'minecraft:armor_stand', x, y, z, {
            tags: ',"squad_player"', data: 'Marker:1b,NoGravity:1b,Invulnerable:1b,Invisible:1b'
        });
    }

    function enemy(server, id, x, y, z, type) {
        summon(server, id, type || 'minecraft:zombie', x, y, z, {
            tags: '',
            data: 'PersistenceRequired:1b,NoAI:1b,NoGravity:1b,Health:100f,Attributes:[{Name:"minecraft:generic.max_health",Base:100.0},{Name:"minecraft:generic.knockback_resistance",Base:1.0}]'
        });
    }

    function wall(server, block) {
        fill(server, '0 100 -13 0 104 13', block || 'minecraft:stone');
    }

    function corridor(server) {
        fill(server, '-4 100 -1 6 104 -1', 'minecraft:stone');
        fill(server, '-4 100 1 6 104 1', 'minecraft:stone');
        fill(server, '0 100 0 15 100 0', 'minecraft:stone');
        [0, 4].forEach(x => {
            fill(server, `${x} 100 -13 ${x} 104 -1`, 'minecraft:stone');
            fill(server, `${x} 100 1 ${x} 104 13`, 'minecraft:stone');
        });
        door(server, 0, 101, 0, 'oak');
        door(server, 4, 101, 0, 'spruce');
    }

    function closeBy(facts, id, target, distance) {
        var observed = facts.npcs[id].distances[target];
        return observed != null && observed <= distance;
    }

    function walkedThrough(npcFacts, gateCount) {
        return npcFacts.jumps.length === 0 && npcFacts.crossings.length === gateCount
            && npcFacts.crossings.every(t => t !== null);
    }

    const cases = [
        {
            id: 'OPEN_CONTROL', ticks: 125, ids: ['a', 'target'],
            setup(s) { npc(s, 'a', -8.5, 100, 0.5); enemy(s, 'target', 6.5, 100, 0.5); },
            assess(f, check) {
                check('approaches_target', closeBy(f, 'a', 'target', 3.4));
                check('target_takes_damage', f.hits.target.length > 0);
            }
        },
        {
            id: 'GRASS_SNOW_SLAB', ticks: 230, ids: ['a', 'target'],
            setup(s) {
                fill(s, '-10 100 -1 10 103 -1', 'minecraft:stone');
                fill(s, '-10 100 1 10 103 1', 'minecraft:stone');
                fill(s, '-3 99 0 -2 99 0', 'minecraft:grass_block');
                command(s, 'setblock -3 100 0 minecraft:grass');
                command(s, 'setblock -2 100 0 minecraft:tall_grass[half=lower]');
                command(s, 'setblock -2 101 0 minecraft:tall_grass[half=upper]');
                command(s, 'setblock -1 100 0 minecraft:snow[layers=3]');
                command(s, 'setblock 0 100 0 minecraft:stone_slab[type=bottom]');
                fill(s, '1 100 0 10 100 0', 'minecraft:stone');
                npc(s, 'a', -7.5, 100, 0.5);
                enemy(s, 'target', 7.5, 101, 0.5);
            },
            assess(f, check) {
                check('crosses_obstacles', f.npcs.a.maxX > 4.1 && closeBy(f, 'a', 'target', 3.4));
                check('reaches_upper_floor', f.npcs.a.maxY >= 101);
            }
        },
        {
            id: 'DOUBLE_DOOR_SLOPE_SOLO', ticks: 220, ids: ['a', 'leader'],
            doors: [[0, 101, 0], [4, 101, 0]],
            setup(s) { corridor(s); leader(s, 10.5, 101, 0.5); npc(s, 'a', -5.5, 100, 0.5); },
            assess(f, check) {
                check('both_doors_open', f.doors.every(t => t !== null));
                check('walks_through_both_doors', walkedThrough(f.npcs.a, 2));
            }
        },
        {
            id: 'DOUBLE_DOOR_SLOPE_EIGHT', ticks: 360,
            ids: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'leader'],
            doors: [[0, 101, 0], [4, 101, 0]],
            setup(s) {
                corridor(s);
                leader(s, 12.5, 101, 0.5);
                this.ids.slice(0, 8).forEach((id, i) => npc(s, id, -5.5 - Math.floor(i / 2), 100, i % 2 ? 0.95 : -0.05));
            },
            assess(f, check) {
                var members = Object.keys(f.npcs).map(id => f.npcs[id]);
                check('both_doors_open', f.doors.every(t => t !== null));
                check('all_eight_cross_on_foot', members.every(n => walkedThrough(n, 2)));
                check('no_npc_lost', members.every(n => n.alive));
            }
        },
        {
            id: 'DOOR_BEHIND_UNRELATED_WALL', ticks: 130, ids: ['a', 'leader'],
            doors: [[-4, 100, 2]],
            setup(s) {
                fill(s, '-10 100 1 10 104 1', 'minecraft:stone');
                door(s, -4, 100, 2, 'oak');
                leader(s, 6.5, 100, 0.5);
                npc(s, 'a', -7.5, 100, 0.5);
            },
            assess(f, check) {
                check('follows_leader', closeBy(f, 'a', 'leader', 4.0));
                check('ignores_unrelated_door', f.doors[0] === null, true);
            }
        },
        {
            id: 'GLASS_SEALED_MELEE', ticks: 170, ids: ['a', 'sealed'],
            setup(s) { wall(s, 'minecraft:glass'); npc(s, 'a', -0.5, 100, 0.5); enemy(s, 'sealed', 1.5, 100, 0.5); },
            assess(f, check) {
                check('no_damage_through_glass', f.hits.sealed.length === 0);
                check('rejects_sealed_target', f.npcs.a.pathSkips > 0);
                check('stays_on_own_side', f.npcs.a.maxX < 0 && f.npcs.a.jumps.length === 0);
            }
        },
        {
            id: 'SHORT_LOS_LONG_DETOUR', ticks: 260, ids: ['a', 'target'],
            setup(s) {
                fill(s, '0 100 -6 0 104 6', 'minecraft:stone');
                npc(s, 'a', -0.5, 100, 0.5);
                enemy(s, 'target', 1.5, 100, 0.5);
            },
            assess(f, check) {
                check('walks_around_wall', f.npcs.a.maxX >= 1.0 && f.npcs.a.maxAbsZ >= 6 && f.npcs.a.jumps.length === 0);
                check('target_takes_damage', f.hits.target.length > 0);
            }
        },
        {
            id: 'LONG_DETOUR_FAR_CONTROL', ticks: 260, ids: ['a', 'target'],
            setup(s) {
                fill(s, '0 100 -6 0 104 6', 'minecraft:stone');
                npc(s, 'a', -5.5, 100, 0.5);
                enemy(s, 'target', 1.5, 100, 0.5);
            },
            assess(f, check) {
                check('walks_around_same_wall_from_further_back', f.npcs.a.maxX >= 1.0 && f.npcs.a.maxAbsZ >= 6 && f.npcs.a.jumps.length === 0);
                check('target_takes_damage', f.hits.target.length > 0);
            }
        },
        {
            id: 'IRON_GATE_BECOMES_PASSABLE', ticks: 250, ids: ['a', 'target'],
            doors: [[0, 100, 0]],
            setup(s) {
                wall(s);
                fill(s, '0 100 0 0 101 0', 'minecraft:air');
                door(s, 0, 100, 0, 'iron');
                npc(s, 'a', -3.5, 100, 0.5);
                enemy(s, 'target', 3.5, 100, 0.5);
            },
            update(s, t) { if (t === 60) command(s, 'setblock 0 101 -1 minecraft:redstone_block'); },
            assess(f, check) {
                var acquired = f.npcs.a.targets.target || [];
                check('iron_only_opens_with_power', f.doors[0] === 60);
                check('reacquires_after_topology_change', acquired.some(t => t >= 60));
                check('first_reacquisition_within_40_ticks', acquired.some(t => t >= 60 && t <= 100), true);
                check('crosses_open_iron_gate', walkedThrough(f.npcs.a, 1));
            }
        },
        {
            id: 'LAVA_BRIDGE_OFF_AXIS', ticks: 260, ids: ['a', 'target'],
            crossings: [[2, 100, 6, 8]],
            setup(s) {
                fill(s, '-15 98 -13 16 98 13', 'minecraft:stone');
                fill(s, '0 99 -13 3 99 13', 'minecraft:lava');
                fill(s, '0 99 6 3 99 7', 'minecraft:stone');
                fill(s, '-15 100 -13 16 102 -13', 'minecraft:stone');
                fill(s, '-15 100 13 16 102 13', 'minecraft:stone');
                npc(s, 'a', -3.5, 100, 0.5);
                enemy(s, 'target', 8.5, 100, 0.5);
            },
            assess(f, check) {
                check('uses_offset_bridge', walkedThrough(f.npcs.a, 1) && f.npcs.a.maxX > 5);
                check('no_lava_fire_or_hp_loss', !f.npcs.a.fire && !f.npcs.a.lava && f.npcs.a.minHp >= f.npcs.a.initialHp);
            }
        },
        {
            id: 'FLYER_LANDS', ticks: 250, ids: ['a', 'flyer'],
            setup(s) { npc(s, 'a', -4.5, 100, 0.5); enemy(s, 'flyer', 2.5, 106, 0.5, 'minecraft:vex'); },
            update(s, t) { if (t === 45) command(s, 'tp @e[tag=sp_flyer,limit=1] 2.5 100 0.5'); },
            assess(f, check) {
                var acquired = f.npcs.a.targets.flyer || [];
                check('ignores_high_flyer', !acquired.some(t => t < 45) && f.npcs.a.pathSkips > 0);
                check('reacquires_landed_flyer', acquired.some(t => t >= 45));
                check('reacquires_within_40_ticks_of_landing', acquired.some(t => t >= 45 && t <= 85), true);
            }
        },
        {
            id: 'SEALED_LEADER_THEN_THREAT', ticks: 220, ids: ['a', 'leader', 'target'], late: ['target'],
            setup(s) { wall(s); leader(s, 5.5, 100, 0.5); npc(s, 'a', -3.5, 100, 0.5); },
            update(s, t) { if (t === 125) enemy(s, 'target', 8.5, 100, 0.5); },
            assess(f, check) {
                var blinks = f.npcs.a.blinks;
                check('recovers_while_idle', blinks.some(t => t < 125), true);
                check('recovers_near_leader', blinks.length > 0 && f.npcs.a.blinkLeaderDistance <= 3.2);
            }
        }
    ].filter(scenario => selectedCases.length === 0 || selectedCases.includes(scenario.id));

    function begin(server, level, scenario) {
        var it = level.getAllEntities().iterator();
        var old = [];
        while (it.hasNext()) {
            var entity = it.next();
            if (entity.getTags().contains('sp_fixture')) old.push(entity);
        }
        old.forEach(entity => entity.discard());
        fill(server, '-15 100 -13 16 107 13', 'minecraft:air');
        fill(server, '-15 99 -13 16 99 13', 'minecraft:stone');
        Squad.reset('COORD_TACTICAL');
        scenario.setup(server);
        var name = runName(scenario);
        var f = {npcs: {}, doors: (scenario.doors || []).map(() => null), hits: {}};
        var crossings = scenario.crossings || (scenario.doors || []).map(xyz => [xyz[0], xyz[1], xyz[2], xyz[2] + 1]);
        emit('begin', {run: name, tick: tick});
        return {scenario: scenario, name: name, start: tick, facts: f, previous: {}, entities: {}, crossings: crossings};
    }

    function findFixtures(level, context) {
        var it = level.getAllEntities().iterator();
        while (it.hasNext()) {
            var entity = it.next();
            var tags = entity.getTags();
            if (!tags.contains('sp_fixture')) continue;
            context.scenario.ids.forEach(id => {
                if (tags.contains('sp_' + id)) context.entities[id] = entity;
            });
        }
    }

    function position(entity) {
        return [entity.getX(), entity.getY(), entity.getZ()].map(value => Math.round(value * 1000) / 1000);
    }

    function distance(a, b) {
        var dx = a[0] - b[0];
        var dy = a[1] - b[1];
        var dz = a[2] - b[2];
        return Math.sqrt(dx * dx + dy * dy + dz * dz);
    }

    function sample(level, context, t) {
        var f = context.facts;
        var entities = context.entities;
        var ids = Object.keys(entities);
        var frame = {};
        ids.forEach(id => {
            var entity = entities[id];
            var p = position(entity);
            var hp = entity.getHealth();
            var previous = context.previous[id];
            var alive = entity.isAlive();
            var s = {p: p, hp: hp, alive: alive};
            if (entity.getTags().contains('squad_ally')) {
                if (!previous) f.npcs[id] = {
                    maxX: p[0], maxY: p[1], maxAbsZ: Math.abs(p[2]), initialHp: hp, minHp: hp,
                    alive: true, fire: false, lava: false, pathSkips: 0, targets: {}, distances: {},
                    jumps: [], blinks: [], blinkLeaderDistance: null, crossTick: null,
                    crossings: context.crossings.map(() => null)
                };
                var n = f.npcs[id];
                var state = Squad.getState(entity);
                var target = entity.getTarget();
                var nav = entity.getNavigation();
                var path = nav.getPath();
                s.target = target === null ? null : ids.find(other => target.getTags().contains('sp_' + other)) || 'other';
                s.los = target === null || typeof entity.hasLineOfSight !== 'function' ? null : entity.hasLineOfSight(target);
                s.path = path === null || typeof path.getNextNodeIndex !== 'function' ? null
                    : [path.getNextNodeIndex(), path.getNodeCount(), path.canReach()];
                s.noReach = state.noReachTicks;
                s.stuck = state.stuckTicks;
                s.blinks = state.unstuckBlinks;
                s.skips = state.pathSkips;
                s.fire = entity.isOnFire();
                s.lava = entity.isInLava();
                n.maxX = Math.max(n.maxX, p[0]);
                n.maxY = Math.max(n.maxY, p[1]);
                n.maxAbsZ = Math.max(n.maxAbsZ, Math.abs(p[2]));
                n.minHp = Math.min(n.minHp, hp);
                n.alive = alive;
                n.fire = n.fire || s.fire;
                n.lava = n.lava || s.lava;
                n.pathSkips = s.skips;
                if (n.crossTick === null && p[0] > 4.8) n.crossTick = t;
                if (s.target !== null && (!previous || previous.target !== s.target)) {
                    if (!n.targets[s.target]) n.targets[s.target] = [];
                    n.targets[s.target].push(t);
                }
                if (previous) {
                    var from = previous.p;
                    if (distance(p, from) > 2.0) n.jumps.push(t);
                    context.crossings.forEach((gate, i) => {
                        var plane = gate[0] + 0.5;
                        if (n.crossings[i] !== null || from[0] >= plane || p[0] < plane) return;
                        var fraction = (plane - from[0]) / (p[0] - from[0]);
                        var y = from[1] + (p[1] - from[1]) * fraction;
                        var z = from[2] + (p[2] - from[2]) * fraction;
                        if (y >= gate[1] - 0.05 && y <= gate[1] + 1.0 && z >= gate[2] && z < gate[3]) n.crossings[i] = t;
                    });
                }
                if (previous && s.blinks > previous.blinks) {
                    n.blinks.push(t);
                    if (entities.leader) n.blinkLeaderDistance = distance(p, position(entities.leader));
                }
                ids.forEach(other => {
                    if (other === id) return;
                    var dist = distance(p, position(entities[other]));
                    n.distances[other] = Math.min(n.distances[other] == null ? Infinity : n.distances[other], dist);
                });
            } else if (id !== 'leader') {
                if (!f.hits[id]) f.hits[id] = [];
                if (previous && hp < previous.hp) f.hits[id].push({tick: t, before: previous.hp, after: hp, at: p});
            }
            frame[id] = s;
        });
        (context.scenario.doors || []).forEach((xyz, i) => {
            var pos = new BlockPos(xyz[0], xyz[1], xyz[2]);
            var block = level.getBlockState(pos);
            if (!(block.getBlock() instanceof DoorBlock)) throw new Error('Missing test door at ' + xyz);
            if (f.doors[i] === null && String(block.getValue(DoorBlock.OPEN)) === 'true') f.doors[i] = t;
        });
        context.previous = frame;
        if (t % 5 === 0) emit('sample', {run: context.name, tick: t, entities: frame});
    }

    function runName(scenario) {
        return scenario.id + '#' + (1 + Math.floor(run / cases.length));
    }

    function advance() {
        run++;
        active = null;
        if (run === cases.length * repetitions) {
            emit('complete', {runs: run});
            finished = true;
        }
    }

    ServerEvents.tick(event => {
        if (finished) return;
        var server = event.server;
        try {
            tick++;
            if (tick === 1) {
                var missingIds = selectedCases.filter(id => !cases.some(scenario => scenario.id === id));
                if (missingIds.length) throw new Error('Unknown scenarios: ' + missingIds.join(','));
                command(server, 'forceload add -16 -16 31 15');
                server.runCommandSilent('gamerule doMobSpawning false');
                server.runCommandSilent('gamerule doDaylightCycle false');
                server.runCommandSilent('time set midnight');
            }
            if (tick < 120) return;
            var arenaLevel = server.overworld();
            if (!active) active = begin(server, arenaLevel, cases[run % cases.length]);
            var scenario = active.scenario;
            var t = tick - active.start;
            if (scenario.update) scenario.update(server, t);
            if (t === 0 || Object.keys(active.entities).length < scenario.ids.length) findFixtures(arenaLevel, active);
            if (t === 5 || t === scenario.ticks) {
                var missing = scenario.ids.filter(id => !active.entities[id] && (t > 5 || !(scenario.late || []).includes(id)));
                if (missing.length) throw new Error(active.name + ': missing ' + missing.join(','));
                if (t === 5) {
                    var removed = scenario.ids.filter(id => active.entities[id] && !active.entities[id].isAlive());
                    if (removed.length) throw new Error(active.name + ': fixtures removed before validation: ' + removed.join(','));
                }
            }
            sample(arenaLevel, active, t);
            if (t !== scenario.ticks) return;
            var checks = [];
            scenario.assess(active.facts, (name, ok, observation) => {
                checks.push({name: name, status: ok ? 'PASS' : (observation ? 'OBSERVED' : 'FAIL')});
            });
            emit('result', {run: active.name, checks: checks, facts: active.facts});
            advance();
        } catch (error) {
            var details = {message: String(error), tick: tick, stack: String(error.stack)};
            if (tick < 120) {
                finished = true;
                emit('error', details);
                return;
            }
            details.run = runName(cases[run % cases.length]);
            details.checks = [{name: 'fixture_or_instrumentation', status: 'ERROR'}];
            emit('result', details);
            advance();
        }
    });
})();
