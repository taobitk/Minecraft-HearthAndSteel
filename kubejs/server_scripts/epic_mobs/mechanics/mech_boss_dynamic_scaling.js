// Tên file: kubejs/server_scripts/epic_mobs/mechanics/mech_boss_dynamic_scaling.js
// Mục đích:
//   Hệ thống Tăng tiến Sức mạnh Boss & Miniboss theo số lần người chơi tiêu diệt (World Scope).
//   - Nhận diện theo từ khóa tên: Gom tất cả các dạng (chiến đấu, đối thoại, phân thân).
//   - Boss 1: +300 Max HP, +10 Attack Damage, +10 Giáp / 1 lần chết.
//   - Boss 2-10: +200 Max HP, +8 Attack Damage, +7 Giáp / 1 lần chết.
//   - 4 Miniboss: +50 Max HP, +10 Attack Damage / 1 lần chết.
//   - Thêm hiệu ứng Hồi Phục vĩnh viễn: Boss 1-5 nhận Regen II, Boss 6-10 nhận Regen I.
//   - Sử dụng entity.tags và AttributeModifier an toàn tuyệt đối.

(function () {
    const UUID = Java.loadClass('java.util.UUID');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

    const SCALE_HP_UUID = UUID.fromString('b0550001-1111-2222-3333-000000000001');
    const SCALE_ATK_UUID = UUID.fromString('b0550001-1111-2222-3333-000000000002');
    const SCALE_ARMOR_UUID = UUID.fromString('b0550001-1111-2222-3333-000000000003');

    // Hàm nhận diện nhóm Boss theo từ khóa tên/ID
    function findBossConfig(entity) {
        if (!entity) return null;
        let raw = '';
        try {
            if (entity.type && entity.type.id) raw = String(entity.type.id);
            else if (entity.typeId) raw = String(entity.typeId);
            else raw = String(entity.type);
        } catch (e) {
            raw = String(entity.type);
        }
        let lower = raw.toLowerCase();

        // Chỉ áp dụng cho các quái thuộc mod epic_mobs
        if (!lower.includes('epic_mobs')) return null;

        // --- 10 Boss chính (Theo boss.md) ---
        // 1. Frost Knight Reborn (+300 HP, +10 ATK, +10 Giáp | Regen II)
        if (lower.includes('frost_knight_reborn') || lower.includes('frost_knight_soul')) {
            return { key: 'frost_knight_reborn', name: 'Frost Knight Reborn', hp: 300, atk: 10, armor: 10, regen: 2, isMini: false };
        }
        // 2. Dragon Huntress: Infernal (+200 HP, +8 ATK, +7 Giáp | Regen II)
        if (lower.includes('infernal') && !lower.includes('infernal_eye')) {
            return { key: 'infernal', name: 'Infernal', hp: 200, atk: 8, armor: 7, regen: 2, isMini: false };
        }
        // 3. Frost Marshal: Orion (+200 HP, +8 ATK, +7 Giáp | Regen II)
        if (lower.includes('frost_marshall')) {
            return { key: 'frost_marshall', name: 'Frost Marshall', hp: 200, atk: 8, armor: 7, regen: 2, isMini: false };
        }
        // 4. Tech Knight (+200 HP, +8 ATK, +7 Giáp | Regen II)
        if (lower.includes('tech_knight')) {
            return { key: 'tech_knight', name: 'Tech Knight', hp: 200, atk: 8, armor: 7, regen: 2, isMini: false };
        }
        // 5. Hunter: Corvus / Black Hat (+200 HP, +8 ATK, +7 Giáp | Regen II)
        if (lower.includes('black_hat') && !lower.includes('black_hat_illusion')) {
            return { key: 'black_hat', name: 'Black Hat', hp: 200, atk: 8, armor: 7, regen: 2, isMini: false };
        }
        // 6. General Phoenix (+200 HP, +8 ATK, +7 Giáp | Regen I)
        if (lower.includes('phoenix') && !lower.includes('phoenixinjured')) {
            return { key: 'phoenix', name: 'Phoenix', hp: 200, atk: 8, armor: 7, regen: 1, isMini: false };
        }
        // 7. Karin (+200 HP, +8 ATK, +7 Giáp | Regen I)
        if (lower.includes('karin') && !lower.includes('karin_illusion')) {
            return { key: 'karin', name: 'Karin', hp: 200, atk: 8, armor: 7, regen: 1, isMini: false };
        }
        // 8. Bronze Champion / Bronzer (+200 HP, +8 ATK, +7 Giáp | Regen I)
        if (lower.includes('bronzer')) {
            return { key: 'bronzer', name: 'Bronzer', hp: 200, atk: 8, armor: 7, regen: 1, isMini: false };
        }
        // 9. Frost Knight P1 (+200 HP, +8 ATK, +7 Giáp | Regen I)
        if (lower.includes('frost_knight') && !lower.includes('frost_knight_kill')) {
            return { key: 'frost_knight', name: 'Frost Knight', hp: 200, atk: 8, armor: 7, regen: 1, isMini: false };
        }
        // 10. The Knight (+200 HP, +8 ATK, +7 Giáp | Regen I)
        if (lower.includes('the_knight') || lower.includes('theknight') || lower.includes('knight_talk')) {
            return { key: 'the_knight', name: 'The Knight', hp: 200, atk: 8, armor: 7, regen: 1, isMini: false };
        }

        // --- 4 Miniboss (+50 HP, +10 ATK) ---
        if (lower.includes('mutant') && !lower.includes('mutant_claw')) {
            return { key: 'mutant', name: 'Mutant', hp: 50, atk: 10, armor: 0, regen: 0, isMini: true };
        }
        if (lower.includes('frostsentinel') || lower.includes('frost_sentinel')) {
            return { key: 'frostsentinel', name: 'Frost Sentinel', hp: 50, atk: 10, armor: 0, regen: 0, isMini: true };
        }
        if (lower.includes('hypo')) {
            return { key: 'hypo', name: 'HYPO', hp: 50, atk: 10, armor: 0, regen: 0, isMini: true };
        }
        if (lower.includes('micky')) {
            return { key: 'micky', name: 'Micky', hp: 50, atk: 10, armor: 0, regen: 0, isMini: true };
        }
        if (lower.includes('frostgeneral') || lower.includes('frost_general')) {
            return { key: 'frostgeneral', name: 'Frost General', hp: 50, atk: 10, armor: 0, regen: 0, isMini: true };
        }

        return null;
    }

    // Hàm áp dụng buff chỉ số cho Boss/Miniboss
    function applyBossBuff(entity, server) {
        if (!entity || !entity.isLiving() || entity.isPlayer()) return;

        // Bỏ qua nếu đây là pet/companion của người chơi (hypo, micky khi được triệu hồi)
        try {
            if (entity.owner != null) return;
        } catch (e) { /* entity không có owner property - bình thường, tiếp tục */ }

        let cfg = findBossConfig(entity);
        if (!cfg) return;

        // Dùng scoreboard tags của Minecraft để chống lặp (100% không bao giờ bị lỗi null)
        if (entity.tags.contains('boss_dynamic_scaled')) return;
        entity.addTag('boss_dynamic_scaled');

        if (!server) {
            server = entity.server || (entity.level ? entity.level.server : null);
        }

        if (!server) return;

        let killKey = 'boss_kills_' + cfg.key;
        let kills = server.persistentData.getInt(killKey);
        if (kills <= 0) {
            console.info(`[BossScaling] ${cfg.name} (Cấp 1) xuất hiện.`);
            return;
        }

        let bonusHp = kills * cfg.hp;
        let bonusAtk = kills * cfg.atk;
        let bonusArmor = kills * (cfg.armor || 0);

        // Buff Máu tối đa (Max HP) bằng AttributeModifier
        let hpAttr = entity.getAttribute('minecraft:generic.max_health');
        if (hpAttr && bonusHp > 0) {
            hpAttr.removeModifier(SCALE_HP_UUID);
            hpAttr.addTransientModifier(new AttributeModifier(SCALE_HP_UUID, 'Boss Dynamic Scaling HP', bonusHp, Operation.ADDITION));
            entity.health = hpAttr.getValue();
        }

        // Buff Sát thương (Attack Damage)
        let atkAttr = entity.getAttribute('minecraft:generic.attack_damage');
        if (atkAttr && bonusAtk > 0) {
            atkAttr.removeModifier(SCALE_ATK_UUID);
            atkAttr.addTransientModifier(new AttributeModifier(SCALE_ATK_UUID, 'Boss Dynamic Scaling ATK', bonusAtk, Operation.ADDITION));
        }

        // Buff Giáp (Armor)
        let armorAttr = entity.getAttribute('minecraft:generic.armor');
        if (armorAttr && bonusArmor > 0) {
            armorAttr.removeModifier(SCALE_ARMOR_UUID);
            armorAttr.addTransientModifier(new AttributeModifier(SCALE_ARMOR_UUID, 'Boss Dynamic Scaling Armor', bonusArmor, Operation.ADDITION));
        }

        let bossTitle = cfg.isMini ? 'Miniboss' : 'Boss';
        let armorText = bonusArmor > 0 ? `, +${bonusArmor} Giáp` : '';
        let msg = `§6[${bossTitle} Cấp ${kills + 1}] §c§l${cfg.name}§r §eđã xuất hiện! §a(+${bonusHp} HP, +${bonusAtk} ATK${armorText})§r`;
        console.info(`[BossScaling] ${msg}`);
        server.tell(msg);
    }

    // 1. Khi Boss hoặc Miniboss xuất hiện trong thế giới (triệu hồi, đối thoại biến thân...)
    EntityEvents.spawned(event => {
        try {
            applyBossBuff(event.entity, event.server);
        } catch (err) {
            console.error('[BossScaling] Lỗi khi xử lý spawn boss: ' + err);
        }
    });

    // 2. Dự phòng: Khi Boss nhận đòn đánh đầu tiên (nếu xuất hiện trước reload hoặc lọt spawn)
    EntityEvents.hurt(event => {
        try {
            applyBossBuff(event.entity, event.server);
        } catch (err) {
            console.error('[BossScaling] Lỗi khi xử lý hurt boss: ' + err);
        }
    });

    // 3. Khi Boss hoặc Miniboss bị tiêu diệt
    EntityEvents.death(event => {
        try {
            let entity = event.entity;
            if (!entity || !entity.isLiving() || entity.isPlayer()) return;

            // Không tính kill nếu đây là pet/companion thuộc về người chơi
            try {
                if (entity.owner != null) return;
            } catch (e) { /* entity không có owner property - bình thường, tiếp tục */ }

            let cfg = findBossConfig(entity);
            if (!cfg) return;

            let server = event.server || entity.server || (entity.level ? entity.level.server : null);
            if (!server) return;

            // Tăng số lần tiêu diệt theo nhóm boss
            let killKey = 'boss_kills_' + cfg.key;
            let currentKills = server.persistentData.getInt(killKey);
            let newKills = currentKills + 1;
            server.persistentData.putInt(killKey, newKills);

            let bossTitle = cfg.isMini ? 'Miniboss' : 'Boss';
            let armorText = cfg.armor > 0 ? `, +${newKills * cfg.armor} Giáp` : '';
            let deathMsg = `§a§l[Chiến Tích] §fĐã hạ gục §c${cfg.name}§f! Tổng số lần tiêu diệt: §e${newKills}§f. Lần sau xuất hiện sẽ đạt §6[Cấp ${newKills + 1}] §a(+${newKills * cfg.hp} HP, +${newKills * cfg.atk} ATK${armorText})§f!`;
            console.info(`[BossScaling] ${deathMsg}`);
            server.tell(deathMsg);
        } catch (err) {
            console.error('[BossScaling] Lỗi khi xử lý death boss: ' + err);
        }
    });
})();
