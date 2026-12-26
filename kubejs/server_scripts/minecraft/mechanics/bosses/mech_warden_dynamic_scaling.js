// Tên file: kubejs/server_scripts/minecraft/mechanics/bosses/mech_warden_dynamic_scaling.js
// Mục đích:
//   Hệ thống Tăng tiến Sức mạnh Warden theo số lần người chơi tiêu diệt (World Scope).
//   - Mỗi lần bị hạ gục -> Con tiếp theo chui lên nhận: +200 Max HP, +20 Attack Damage, +10 Giáp.
//   - Tự động cộng chỉ số dưới MỌI hình thức xuất hiện (spawned & đòn đánh đầu tiên hurt).
//   - Sử dụng entity.tags và AttributeModifier (100% an toàn, không lo lỗi null).

(function () {
    const UUID = Java.loadClass('java.util.UUID');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

    const WARDEN_HP_UUID = UUID.fromString('a04de001-1111-2222-3333-000000000001');
    const WARDEN_ATK_UUID = UUID.fromString('a04de001-1111-2222-3333-000000000002');
    const WARDEN_ARMOR_UUID = UUID.fromString('a04de001-1111-2222-3333-000000000003');

    const STEP_HP = 200.0;
    const STEP_ATK = 20.0;
    const STEP_ARMOR = 10.0;

    function applyWardenBuff(entity, server) {
        if (!entity || !entity.isLiving() || entity.isPlayer()) return;
        let eType = (global.MobEquipCore && global.MobEquipCore.getEntityId) ? global.MobEquipCore.getEntityId(entity) : String(entity.type).replace(/^entity\.([^.]+)\./, '$1:');
        if (eType !== 'minecraft:warden') return;

        // Dùng scoreboard tags của Minecraft để chống buff lặp lại
        if (entity.tags.contains('warden_dynamic_scaled')) return;
        entity.addTag('warden_dynamic_scaled');

        if (!server) {
            server = entity.server || (entity.level ? entity.level.server : null);
        }
        if (!server) return;

        let kills = server.persistentData.getInt('boss_kills_warden');
        if (kills <= 0) {
            console.info('[WardenScaling] Warden (Cấp 1) xuất hiện.');
            return;
        }

        let bonusHp = kills * STEP_HP;
        let bonusAtk = kills * STEP_ATK;
        let bonusArmor = kills * STEP_ARMOR;

        // 1. Buff Máu tối đa (Max HP)
        let hpAttr = entity.getAttribute('minecraft:generic.max_health');
        if (hpAttr && bonusHp > 0) {
            hpAttr.removeModifier(WARDEN_HP_UUID);
            hpAttr.addTransientModifier(new AttributeModifier(WARDEN_HP_UUID, 'Warden Dynamic Scaling HP', bonusHp, Operation.ADDITION));
            entity.health = hpAttr.getValue();
        }

        // 2. Buff Sát thương (Attack Damage)
        let atkAttr = entity.getAttribute('minecraft:generic.attack_damage');
        if (atkAttr && bonusAtk > 0) {
            atkAttr.removeModifier(WARDEN_ATK_UUID);
            atkAttr.addTransientModifier(new AttributeModifier(WARDEN_ATK_UUID, 'Warden Dynamic Scaling ATK', bonusAtk, Operation.ADDITION));
        }

        // 3. Buff Giáp (Armor)
        let armorAttr = entity.getAttribute('minecraft:generic.armor');
        if (armorAttr && bonusArmor > 0) {
            armorAttr.removeModifier(WARDEN_ARMOR_UUID);
            armorAttr.addTransientModifier(new AttributeModifier(WARDEN_ARMOR_UUID, 'Warden Dynamic Scaling Armor', bonusArmor, Operation.ADDITION));
        }

        let msg = `§4§l[Thần Hộ Mệnh Cấp ${kills + 1}] §1§lWarden§r §cđã trỗi dậy từ bóng tối sâu thẳm! §a(+${bonusHp} HP, +${bonusAtk} ATK, +${bonusArmor} Giáp)§r`;
        console.info(`[WardenScaling] ${msg}`);
        server.tell(msg);
    }

    // 1. Khi Warden xuất hiện (chui từ sculk shrieker lên hoặc spawn tự nhiên)
    EntityEvents.spawned(event => {
        try {
            applyWardenBuff(event.entity, event.server);
        } catch (err) {
            console.error('[WardenScaling] Lỗi khi xử lý spawn Warden: ' + err);
        }
    });

    // 2. Dự phòng: Khi Warden nhận đòn đánh đầu tiên
    EntityEvents.hurt(event => {
        try {
            applyWardenBuff(event.entity, event.server);
        } catch (err) {
            console.error('[WardenScaling] Lỗi khi xử lý hurt Warden: ' + err);
        }
    });

    // 3. Khi Warden bị người chơi tiêu diệt
    EntityEvents.death(event => {
        try {
            let entity = event.entity;
            if (!entity || !entity.isLiving() || entity.isPlayer()) return;
            let eType = (global.MobEquipCore && global.MobEquipCore.getEntityId) ? global.MobEquipCore.getEntityId(entity) : String(entity.type).replace(/^entity\.([^.]+)\./, '$1:');
        if (eType !== 'minecraft:warden') return;

            let server = event.server || entity.server || (entity.level ? entity.level.server : null);
            if (!server) return;

            let currentKills = server.persistentData.getInt('boss_kills_warden');
            let newKills = currentKills + 1;
            server.persistentData.putInt('boss_kills_warden', newKills);

            let deathMsg = `§a§l[Chiến Tích] §fĐã tiêu diệt §1§lWarden§f! Tổng số lần hạ gục: §e${newKills}§f. Lần sau trỗi dậy sẽ đạt §4§l[Cấp ${newKills + 1}] §a(+${newKills * STEP_HP} HP, +${newKills * STEP_ATK} ATK, +${newKills * STEP_ARMOR} Giáp)§f!`;
            console.info(`[WardenScaling] ${deathMsg}`);
            server.tell(deathMsg);
        } catch (err) {
            console.error('[WardenScaling] Lỗi khi xử lý death Warden: ' + err);
        }
    });
})();
