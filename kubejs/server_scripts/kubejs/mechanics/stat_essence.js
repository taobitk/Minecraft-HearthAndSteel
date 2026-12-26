// server_scripts/kubejs/mechanics/stat_essence.js
// Permanent player base stat booster (single item asset: kubejs:stat_essence).
//   Tier 3: +1.0 Max HP  OR +0.2 Attack Damage
//   Tier 4: +2.0 Max HP  OR +0.4 Attack Damage OR +0.1 Attack Speed (cap 0.5 -> overflow +0.4 DMG)
//   Tier 5: +4.0 Max HP  OR +1.0 Attack Damage OR +0.1 Attack Speed (cap 0.5 -> overflow +1.0 DMG)
// Stored in player.persistentData.statEssence and re-applied on login & respawn.

(function () {
    const Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
    const UUID = Java.loadClass('java.util.UUID');
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
    const ListTag = Java.loadClass('net.minecraft.nbt.ListTag');
    const StringTag = Java.loadClass('net.minecraft.nbt.StringTag');

    const DATA_KEY = 'statEssence';
    const MAX_ATTACK_SPEED = 0.5;

    const UUID_HP = UUID.fromString('c4a30010-1111-4444-8888-000000000001');
    const UUID_DMG = UUID.fromString('c4a30010-1111-4444-8888-000000000002');
    const UUID_SPD = UUID.fromString('c4a30010-1111-4444-8888-000000000003');

    const STAT_TABLE = {
        3: [
            { type: 'max_health',    amount: 1.0 },
            { type: 'attack_damage', amount: 0.2 }
        ],
        4: [
            { type: 'max_health',    amount: 2.0 },
            { type: 'attack_damage', amount: 0.4 },
            { type: 'attack_speed',  amount: 0.1 }
        ],
        5: [
            { type: 'max_health',    amount: 4.0 },
            { type: 'attack_damage', amount: 1.0 },
            { type: 'attack_speed',  amount: 0.1 }
        ]
    };

    const round2 = v => Math.round(v * 100) / 100;

    function getStatLabel(type) {
        if (type === 'max_health') return 'Máu Tối Đa';
        if (type === 'attack_damage') return 'Sát Thương';
        if (type === 'attack_speed') return 'Tốc Độ Tấn Công';
        return type;
    }

    function getOverflowDamage(tier) {
        return tier >= 5 ? 1.0 : 0.4;
    }

    function getStore(player) {
        let pd = player.persistentData || player.getPersistentData();
        if (!pd.contains(DATA_KEY)) {
            pd.put(DATA_KEY, {});
        }
        let st = pd.getCompound(DATA_KEY);
        if (!st.contains('max_health')) st.putDouble('max_health', 0.0);
        if (!st.contains('attack_damage')) st.putDouble('attack_damage', 0.0);
        if (!st.contains('attack_speed')) st.putDouble('attack_speed', 0.0);
        return st;
    }

    function applyModifier(player, attr, uuid, name, value) {
        let inst = player.getAttribute(attr);
        if (!inst) return;
        inst.removeModifier(uuid);
        if (value > 0.0001) {
            inst.addPermanentModifier(new AttributeModifier(uuid, name, value, Operation.ADDITION));
        }
    }

    function syncPlayerAttributes(player) {
        let st = getStore(player);
        let hp = st.getDouble('max_health');
        let dmg = st.getDouble('attack_damage');
        let spd = Math.min(MAX_ATTACK_SPEED, st.getDouble('attack_speed'));
        applyModifier(player, Attributes.MAX_HEALTH, UUID_HP, 'stat_essence_hp', hp);
        applyModifier(player, Attributes.ATTACK_DAMAGE, UUID_DMG, 'stat_essence_dmg', dmg);
        applyModifier(player, Attributes.ATTACK_SPEED, UUID_SPD, 'stat_essence_spd', spd);
    }

    global.createStatEssence = (tier, forcedType) => {
        let pool = STAT_TABLE[tier] || STAT_TABLE[3];
        let entry = null;
        if (forcedType) {
            for (let i = 0; i < pool.length; i++) {
                if (pool[i].type === forcedType) { entry = pool[i]; break; }
            }
        }
        if (!entry) {
            entry = pool[Math.floor(Math.random() * pool.length)];
        }

        let item = Item.of('kubejs:stat_essence', 1);
        let tag = new CompoundTag();
        tag.putInt('stat_tier', tier);
        tag.putString('stat_type', entry.type);
        tag.putDouble('stat_amount', entry.amount);

        let color = tier === 5 ? 'light_purple' : (tier === 4 ? 'gold' : 'aqua');
        let label = getStatLabel(entry.type);
        let display = new CompoundTag();
        display.putString('Name', JSON.stringify({
            text: `Tinh Chất Bậc ${tier}: +${entry.amount} ${label}`,
            color: color,
            italic: false
        }));

        let lore = new ListTag();
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Tăng vĩnh viễn +${entry.amount} ${label}`,
            color: 'green',
            italic: false
        })));
        if (entry.type === 'attack_speed') {
            let ov = getOverflowDamage(tier);
            lore.add(StringTag.valueOf(JSON.stringify({
                text: `Giới hạn +${MAX_ATTACK_SPEED} Tốc Đánh (đầy sẽ chuyển +${ov} Sát Thương)`,
                color: 'yellow',
                italic: false
            })));
        }
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Chuột phải để hấp thụ (dùng 1 lần biến mất)`,
            color: 'gray',
            italic: true
        })));
        display.put('Lore', lore);
        tag.put('display', display);

        item.setNbt(tag);
        return item;
    };

    global.applyStatEssenceItem = (player, stack) => {
        if (!player || !stack || stack.isEmpty()) return false;
        let nbt = stack.nbt;
        if (!nbt || !nbt.contains('stat_type')) {
            player.tell('§cTinh chất này chưa có thông số chỉ số!');
            return false;
        }
        let tier = nbt.contains('stat_tier') ? nbt.getInt('stat_tier') : 3;
        let type = String(nbt.getString('stat_type'));
        let amount = nbt.getDouble('stat_amount');
        if (amount <= 0) return false;

        let st = getStore(player);
        let converted = false;
        let finalType = type;
        let finalAmount = amount;

        if (type === 'attack_speed') {
            let curSpd = round2(st.getDouble('attack_speed'));
            if (curSpd >= MAX_ATTACK_SPEED - 0.0001) {
                finalType = 'attack_damage';
                finalAmount = getOverflowDamage(tier);
                converted = true;
            } else {
                let newSpd = round2(Math.min(MAX_ATTACK_SPEED, curSpd + amount));
                st.putDouble('attack_speed', newSpd);
            }
        }

        if (finalType === 'max_health') {
            st.putDouble('max_health', round2(st.getDouble('max_health') + finalAmount));
        } else if (finalType === 'attack_damage') {
            st.putDouble('attack_damage', round2(st.getDouble('attack_damage') + finalAmount));
        }

        syncPlayerAttributes(player);
        stack.shrink(1);

        let curTotal = round2(st.getDouble(finalType));
        if (converted) {
            player.tell(`§eTốc Độ Tấn Công đã đạt tối đa (§f+${MAX_ATTACK_SPEED}§e)! Chuyển sang §a+${finalAmount} Sát Thương §7(tổng: +${curTotal}).`);
        } else {
            let extra = finalType === 'attack_speed' ? ` / +${MAX_ATTACK_SPEED}` : '';
            player.tell(`§aĐã hấp thụ Tinh Chất Bậc ${tier}: §f+${finalAmount} ${getStatLabel(finalType)} §7(tổng: +${curTotal}${extra}).`);
        }
        player.level.playSound(null, player.getX(), player.getY(), player.getZ(), 'minecraft:entity.player.levelup', 'players', 0.8, 1.3);
        return true;
    };

    ItemEvents.rightClicked('kubejs:stat_essence', event => {
        if (event.level.isClientSide()) return;
        let ok = global.applyStatEssenceItem(event.player, event.item);
        if (ok) {
            event.player.swing(event.hand, true);
            event.cancel();
        }
    });

    PlayerEvents.loggedIn(event => {
        syncPlayerAttributes(event.player);
    });

    PlayerEvents.respawned(event => {
        syncPlayerAttributes(event.player);
    });

    console.info('[StatEssence] Loaded permanent stat essence handler.');
})();
