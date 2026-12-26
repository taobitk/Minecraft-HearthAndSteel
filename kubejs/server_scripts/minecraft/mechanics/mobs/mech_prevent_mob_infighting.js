// Tên file: kubejs/server_scripts/minecraft/mechanics/mobs/mech_prevent_mob_infighting.js
// Mục đích: Ngăn quái vật hoang dã tự đánh nhau (Friendly Fire & Infighting AI).

let monsterTeamInitialized = false;

function ensureMonsterTeam(server) {
    if (!server || monsterTeamInitialized) return;
    try {
        let scoreboard = server.scoreboard;
        let team = scoreboard.getPlayerTeam('monsters');
        if (!team) {
            team = scoreboard.addPlayerTeam('monsters');
        }
        team.setAllowFriendlyFire(false);
        server.runCommandSilent('gamerule maxEntityCramming 100');
        monsterTeamInitialized = true;
    } catch (e) {
        // Fallback qua command nếu scoreboard API có lỗi
        try {
            server.runCommandSilent('team add monsters');
            server.runCommandSilent('team modify monsters friendlyfire false');
            server.runCommandSilent('gamerule maxEntityCramming 100');
            monsterTeamInitialized = true;
        } catch (err) { }
    }
}

ServerEvents.loaded(event => {
    monsterTeamInitialized = false;
    ensureMonsterTeam(event.server);
    console.info('[Infighting] team monsters: friendlyfire=false | maxEntityCramming=100');
});

EntityEvents.spawned(event => {
    try {
        let entity = event.entity;
        // Chỉ áp dụng tuyệt đối cho Quái Vật (Monster), loại trừ hoàn toàn động vật, dân làng, người chơi
        if (!entity || !entity.isMonster()) return;

        // Bỏ qua quái đã có chủ hoặc quái triệu hồi (pet, companion, minion v.v.)
        if (entity.tags.contains('summoned_minion')) return;

        let nbt = entity.nbt;
        let forgeData = nbt ? nbt.getCompound('ForgeData') : null;
        let hasOwner = (forgeData && (forgeData.contains('ownerUUID') || forgeData.contains('Owner'))) || (nbt && (nbt.contains('Owner') || nbt.contains('SummonLifeTicks')));
        if (hasOwner) return;

        // 1. Gán scoreboard tag ngay lập tức (đồng bộ)
        entity.addTag('wild_monster');

        // 2. Lấy Server qua level của event hoặc entity (đảm bảo không bị undefined)
        let server = (event.level && event.level.server) ? event.level.server : entity.server;
        if (server) {
            ensureMonsterTeam(server);
            let scoreboard = server.scoreboard;
            let team = scoreboard.getPlayerTeam('monsters');
            if (team) {
                scoreboard.addPlayerToTeam(entity.stringUuid, team);
            }
            server.runCommandSilent('team join monsters ' + entity.stringUuid);
        }
    } catch (err) { }
});

EntityEvents.hurt(event => {
    try {
        let victim = event.entity;
        let source = event.source;
        if (!victim || !source) return;

        let attacker = source.actual;

        // Trường hợp 1: Có kẻ tấn công trực tiếp
        if (attacker) {
            // Chỉ can thiệp khi cả nạn nhân và kẻ tấn công đều là quái vật
            if (victim.isMonster() && attacker.isMonster()) {
                // Không can thiệp nếu là lính / minion triệu hồi của người chơi
                if (victim.tags.contains('summoned_minion') || attacker.tags.contains('summoned_minion')) return;

                // 1. HỦY TUYỆT ĐỐI SÁT THƯƠNG
                event.cancel();

                // 2. XÓA MỤC TIÊU THÙ HẰN: Ngăn AI quay lại cắn xé nhau
                try {
                    if (victim.target === attacker) {
                        victim.target = null;
                    }
                    if (attacker.target === victim) {
                        attacker.target = null;
                    }
                    if (typeof victim.setLastHurtByMob === 'function') {
                        victim.setLastHurtByMob(null);
                    }
                    if (typeof attacker.setLastHurtByMob === 'function') {
                        attacker.setLastHurtByMob(null);
                    }
                } catch (e) { }
            }
        }
    } catch (err) { }
});

// 3. Quét định kỳ mỗi 1 giây (20 ticks) quanh người chơi để đảm bảo quái cũ đều vào team và xóa thù hằn
PlayerEvents.tick(event => {
    let player = event.player;
    if (player.age % 20 === 0) {
        let level = player.level;
        let server = (level && level.server) ? level.server : player.server;
        if (level && server) {
            try {
                ensureMonsterTeam(server);
                let scoreboard = server.scoreboard;
                let team = scoreboard.getPlayerTeam('monsters');

                let aabb = player.boundingBox.inflate(32);
                let entities = level.getEntitiesWithin(aabb);
                entities.forEach(entity => {
                    // Chỉ quét quái vật, bỏ qua động vật và minion
                    if (entity && entity.isMonster() && !entity.tags.contains('summoned_minion')) {
                        // Nếu chưa có tag hoặc chưa vào team -> đưa vào team monsters
                        if (!entity.tags.contains('wild_monster') || entity.team === null) {
                            entity.addTag('wild_monster');
                            if (team) {
                                scoreboard.addPlayerToTeam(entity.stringUuid, team);
                            }
                            server.runCommandSilent('team join monsters ' + entity.stringUuid);
                        }

                        // Nếu quái đang nhắm vào 1 con quái khác -> Xóa target ngay lập tức
                        let target = entity.target;
                        if (target && target.isMonster() && !target.tags.contains('summoned_minion')) {
                            entity.target = null;
                            if (typeof entity.setLastHurtByMob === 'function') {
                                entity.setLastHurtByMob(null);
                            }
                        }
                    }
                });
            } catch (err) { }
        }
    }
});
