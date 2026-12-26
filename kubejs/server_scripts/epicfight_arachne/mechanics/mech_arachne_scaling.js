// server_scripts/epicfight_arachne/mechanics/mech_arachne_scaling.js
// -----------------------------------------------------------------
// Cơ chế Tăng tiến Sức mạnh Arachne (World Scope)
// Chỉ số gốc : 1600 Max HP, 20 ATK (cấu hình tại startup_scripts)
// Bước nhảy   : +300 Max HP, +15 Attack Damage mỗi lần bị tiêu diệt
// -------------------------------------------------------

(function () {
    const UUID = Java.loadClass('java.util.UUID');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

    const ENTITY_ID  = 'epicfight_arachne:arachne';
    const KILL_KEY   = 'mob_kills_epicfight_arachne_arachne';
    const BONUS_HP   = 300;   // HP tăng thêm mỗi lần kill (bước nhảy)
    const BONUS_ATK  = 15;  // ATK tăng thêm mỗi lần kill (bước nhảy)
    const BASE_HP    = 1600;    // Base HP hiển thị
    const BASE_ATK   = 20;   // Base ATK hiển thị
    const LABEL      = 'Arachne';

    const SCALE_HP_UUID  = UUID.fromString('9441004f-0e8b-4fe3-b883-760d50f9f970');
    const SCALE_ATK_UUID = UUID.fromString('9229f46e-1314-4914-8e07-085e670d1ba1');

    // Nhận diện entity mục tiêu chuẩn xác
    function isTarget(entity) {
        if (!entity || !entity.isLiving() || entity.isPlayer()) return false;
        let t = '';
        try {
            if (entity.type && entity.type.id) t = String(entity.type.id);
            else if (entity.typeId) t = String(entity.typeId);
            else t = String(entity.type);
        } catch (e) {
            t = String(entity.type);
        }
        return t === ENTITY_ID || t.toLowerCase().includes(ENTITY_ID.toLowerCase());
    }

    // Áp dụng bước nhảy tăng tiến cho entity vừa xuất hiện
    function applyScaling(entity, server) {
        if (!isTarget(entity)) return;
        // Bo qua neu la pet/companion cua nguoi choi
        try { if (entity.owner != null) return; } catch (e) {}

        // Chống lặp: chỉ buff 1 lần mỗi lần spawn
        if (entity.tags.contains('mob_scaled')) return;
        entity.addTag('mob_scaled');

        if (!server) server = entity.server || (entity.level ? entity.level.server : null);
        if (!server) return;

        let kills = server.persistentData.getInt(KILL_KEY);
        if (kills <= 0) {
            console.info('[MobScaling] ' + LABEL + ' xuat hien (Cap 1, chi so goc: ' + (BASE_HP > 0 ? BASE_HP + ' HP' : 'mac dinh') + ').');
            let msg = '\u00a76[Cap 1] \u00a7c\u00a7l' + LABEL + '\u00a7r' + (BASE_HP > 0 ? ' \u00a7e(' + BASE_HP + ' HP, ' + BASE_ATK + ' ATK)' : '') + ' \u00a7eda xuat hien!\u00a7r';
            server.tell(msg);
            return;
        }

        let bonusHp  = kills * BONUS_HP;
        let bonusAtk = kills * BONUS_ATK;

        let hpAttr = entity.getAttribute('minecraft:generic.max_health');
        if (hpAttr) {
            hpAttr.removeModifier(SCALE_HP_UUID);
            hpAttr.addTransientModifier(new AttributeModifier(SCALE_HP_UUID, 'Mob Scaling HP', bonusHp, Operation.ADDITION));
            entity.health = hpAttr.getValue();
        }

        let atkAttr = entity.getAttribute('minecraft:generic.attack_damage');
        if (atkAttr) {
            atkAttr.removeModifier(SCALE_ATK_UUID);
            atkAttr.addTransientModifier(new AttributeModifier(SCALE_ATK_UUID, 'Mob Scaling ATK', bonusAtk, Operation.ADDITION));
        }

        let totalHp = hpAttr ? Math.round(hpAttr.getValue()) : (BASE_HP + bonusHp);
        let totalAtk = atkAttr ? Math.round(atkAttr.getValue()) : (BASE_ATK + bonusAtk);
        let msg = '\u00a76[Cap ' + (kills + 1) + '] \u00a7c\u00a7l' + LABEL
                + '\u00a7r \u00a7e(+' + bonusHp + ' HP, +' + bonusAtk + ' ATK'
                + ' \u2192 Tong: \u00a7a' + totalHp + ' HP\u00a7e, \u00a7c' + totalAtk + ' ATK\u00a7e)\u00a7r';
        console.info('[MobScaling] ' + msg);
        server.tell(msg);
    }

    // Khi spawn
    EntityEvents.spawned(event => {
        try { applyScaling(event.entity, event.server); }
        catch (err) { console.error('[MobScaling] Spawn error: ' + err); }
    });

    // Dự phòng: đòn đánh đầu tiên
    EntityEvents.hurt(event => {
        try { applyScaling(event.entity, event.server); }
        catch (err) { console.error('[MobScaling] Hurt error: ' + err); }
    });

    // Khi bị giết → tăng kill count
    EntityEvents.death(event => {
        try {
            let entity = event.entity;
            if (!isTarget(entity)) return;
            // Khong tinh kill neu la pet/companion
            try { if (entity.owner != null) return; } catch (e) {}

            let server = event.server || entity.server || (entity.level ? entity.level.server : null);
            if (!server) return;

            let kills    = server.persistentData.getInt(KILL_KEY);
            let newKills = kills + 1;
            server.persistentData.putInt(KILL_KEY, newKills);

            let nextTotalHp  = (BASE_HP > 0 ? BASE_HP : 0) + (newKills * BONUS_HP);
            let nextTotalAtk = (BASE_ATK > 0 ? BASE_ATK : 0) + (newKills * BONUS_ATK);
            let nextHpStr = BASE_HP > 0 ? 'Tong: ' + nextTotalHp + ' HP' : '+' + (newKills * BONUS_HP) + ' HP';
            let nextAtkStr = BASE_ATK > 0 ? 'Tong: ' + nextTotalAtk + ' ATK' : '+' + (newKills * BONUS_ATK) + ' ATK';

            let msg = '\u00a7a\u00a7l[Chien Tich] \u00a7fDa ha guc \u00a7c' + LABEL
                    + '\u00a7f! Tong so lan ha: \u00a7e' + newKills
                    + '\u00a7f. Lan sau xuat hien se dat \u00a76[Cap ' + (newKills + 1) + ']'
                    + ' \u00a7a(' + nextHpStr + ', ' + nextAtkStr + ')\u00a7f!';
            console.info('[MobScaling] ' + msg);
            server.tell(msg);
        } catch (err) {
            console.error('[MobScaling] Death error: ' + err);
        }
    });
})();
