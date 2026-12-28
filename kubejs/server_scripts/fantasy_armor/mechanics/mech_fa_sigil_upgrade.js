// server_scripts/fantasy_armor/mechanics/mech_fa_sigil_upgrade.js
// -----------------------------------------------------------------
// 1. Right-click with kubejs:fa_sigil_1..5 in main hand + fantasy_armor
//    piece in off-hand to upgrade fa_tier +0 -> +1 -> +2 -> +3 -> +4 -> +5.
//    Preserves 100% Enchantments, RepairCost, and resets Damage=0.
// 2. Grants the authentic Fantasy Armor set bonus effects ONLY when
//    wearing a full matching 4/4 set all upgraded to +5 (fa_tier >= 5).
// -----------------------------------------------------------------

(function () {
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
    const ListTag = Java.loadClass('net.minecraft.nbt.ListTag');
    const StringTag = Java.loadClass('net.minecraft.nbt.StringTag');
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');

    const TIER_META = [
        { suffix: '',          color: 'white',        label: '+0 (Sắt)' },
        { suffix: ' §e+1',     color: 'yellow',       label: '+1 (Vàng)' },
        { suffix: ' §a+2',     color: 'green',        label: '+2 (Lục bảo)' },
        { suffix: ' §b+3',     color: 'aqua',         label: '+3 (Kim cương)' },
        { suffix: ' §d+4',     color: 'light_purple', label: '+4 (Netherite)' },
        { suffix: ' §6§l+5',   color: 'gold',         label: '+5 (Endgame)' }
    ];

    const SET_EFFECTS_PLUS5 = {
        eclipse_soldier:       [['minecraft:strength', 0], ['minecraft:resistance', 0]],
        dragonslayer:          [['minecraft:strength', 0], ['minecraft:fire_resistance', 0]],
        hero:                  [['minecraft:regeneration', 0]],
        golden_horns:          [['minecraft:haste', 1]],
        thief:                 [['minecraft:jump_boost', 0]],
        wandering_wizard:      [['minecraft:water_breathing', 0], ['minecraft:night_vision', 0], ['minecraft:fire_resistance', 0]],
        chess_board_knight:    [['minecraft:haste', 0], ['minecraft:regeneration', 0], ['minecraft:strength', 0]],
        dark_lord:             [['minecraft:strength', 0], ['minecraft:night_vision', 0], ['minecraft:fire_resistance', 0]],
        sunset_wings:          [['minecraft:jump_boost', 0]],
        fog_guard:             [['minecraft:fire_resistance', 0], ['minecraft:resistance', 0]],
        dark_cover:            [['minecraft:regeneration', 0], ['minecraft:strength', 0]],
        spark_of_dawn:         [['minecraft:night_vision', 0], ['minecraft:fire_resistance', 0]],
        golden_execution:      [['minecraft:strength', 0]],
        forgotten_trace:       [['minecraft:haste', 0], ['minecraft:regeneration', 0]],
        redeemer:              [['minecraft:strength', 0], ['minecraft:fire_resistance', 0]],
        twinned:               [['minecraft:regeneration', 0], ['minecraft:haste', 1]],
        gilded_hunt:           [['minecraft:jump_boost', 0], ['minecraft:strength', 0]],
        lady_maria:            [['minecraft:strength', 0], ['minecraft:regeneration', 0]],
        crucible_knight:       [['minecraft:fire_resistance', 0], ['minecraft:regeneration', 0]],
        evening_ghost:         [['minecraft:regeneration', 0], ['minecraft:night_vision', 0]],
        ronin:                 [['minecraft:jump_boost', 0]],
        malenia:               [['minecraft:regeneration', 0]],
        old_knight:            [['minecraft:strength', 0], ['minecraft:resistance', 0]],
        silver_knight:         [['minecraft:luck', 0], ['minecraft:strength', 0]],
        dead_gladiator:        [['minecraft:regeneration', 0]],
        flesh_of_the_feaster:  [['minecraft:resistance', 0]],
        wind_worshipper:       [['minecraft:jump_boost', 0]],
        grave_sentinel:        [['minecraft:strength', 0], ['minecraft:fire_resistance', 0]],
        ornstein:              [['minecraft:regeneration', 0], ['minecraft:resistance', 0]],
        dawncrest:             [['minecraft:regeneration', 0], ['minecraft:fire_resistance', 0]]
    };

    const SLOTS_SUFFIX = ['_helmet', '_chestplate', '_leggings', '_boots'];

    function extractSetName(itemId) {
        if (!itemId || !itemId.startsWith('fantasy_armor:')) return null;
        let path = itemId.substring('fantasy_armor:'.length);
        for (let i = 0; i < SLOTS_SUFFIX.length; i++) {
            let suf = SLOTS_SUFFIX[i];
            if (path.endsWith(suf)) {
                return path.substring(0, path.length - suf.length);
            }
        }
        return null;
    }

    function getTier(stack) {
        if (!stack || stack.isEmpty()) return 0;
        let tag = stack.nbt;
        if (tag && tag.contains('fa_tier')) {
            let t = tag.getInt('fa_tier');
            return t < 0 ? 0 : (t > 5 ? 5 : t);
        }
        return 0;
    }

    function applyTierUpgrade(offStack, targetTier) {
        let tag = offStack.hasNBT() ? offStack.nbt.copy() : new CompoundTag();
        tag.remove('Damage');
        tag.remove('display');
        tag.putInt('fa_tier', targetTier);

        let meta = TIER_META[targetTier];
        let baseName = Item.of(offStack.id).displayName.getString();
        let dTag = new CompoundTag();
        dTag.putString('Name', JSON.stringify({ text: baseName + meta.suffix, italic: false }));
        let lore = new ListTag();
        lore.add(StringTag.valueOf(JSON.stringify({ text: 'Bậc thời trang: ' + meta.label, color: meta.color, italic: false })));
        if (targetTier === 5) {
            lore.add(StringTag.valueOf(JSON.stringify({ text: '★ Đủ bộ 4 món +5: Mở hiệu ứng Set Bonus!', color: 'gold', italic: false })));
        }
        dTag.put('Lore', lore);
        tag.put('display', dTag);

        offStack.setNbt(tag);
        return offStack;
    }

    global.upgradeFantasyArmorStack = function (offStack, targetTier) {
        if (!offStack || offStack.isEmpty()) return { ok: false, reason: 'empty' };
        if (!offStack.id.startsWith('fantasy_armor:')) return { ok: false, reason: 'not_fa' };
        let cur = getTier(offStack);
        if (cur !== targetTier - 1) return { ok: false, reason: 'wrong_tier', current: cur, required: targetTier - 1 };
        applyTierUpgrade(offStack, targetTier);
        return { ok: true, tier: targetTier };
    };

    const SLOT_LABELS = ['Mũ', 'Áo', 'Quần', 'Giày'];

    for (let k = 1; k <= 5; k++) {
        (function (targetTier) {
            ItemEvents.rightClicked('kubejs:fa_sigil_' + targetTier, event => {
                if (event.hand != 'MAIN_HAND') return;
                if (event.level.isClientSide()) return;
                let player = event.player;
                let required = targetTier - 1;

                // 1. Prefer off-hand if it's a matching Fantasy Armor piece
                let off = player.getOffHandItem();
                if (off && !off.isEmpty() && off.id.startsWith('fantasy_armor:') && getTier(off) === required) {
                    if (off.getCount() > 1) {
                        let single = off.copy();
                        single.setCount(1);
                        applyTierUpgrade(single, targetTier);
                        off.shrink(1);
                        player.give(single);
                    } else {
                        applyTierUpgrade(off, targetTier);
                    }
                    if (!player.isCreative()) event.item.shrink(1);
                    player.playSound('minecraft:block.anvil.use', 0.9, 1.0 + targetTier * 0.08);
                    player.playSound('minecraft:entity.player.levelup', 0.6, 1.2);
                    player.displayClientMessage(Text.of('§a✦ Đã cường hóa 1 mảnh tay phụ lên ' + TIER_META[targetTier].label + '!'), true);
                    event.cancel();
                    return;
                }

                // 2. Otherwise upgrade the FIRST worn Fantasy Armor piece matching required tier
                let wornCount = 0;
                for (let i = 0; i < 4; i++) {
                    let slot = ARMOR_SLOTS[i];
                    let piece = player.getItemBySlot(slot);
                    if (piece && !piece.isEmpty() && piece.id.startsWith('fantasy_armor:')) {
                        wornCount++;
                        if (getTier(piece) === required) {
                            applyTierUpgrade(piece, targetTier);
                            if (!player.isCreative()) event.item.shrink(1);
                            player.playSound('minecraft:block.anvil.use', 0.9, 1.0 + targetTier * 0.08);
                            player.playSound('minecraft:entity.player.levelup', 0.6, 1.2);
                            player.displayClientMessage(Text.of('§a✦ Đã cường hóa §f' + SLOT_LABELS[i] + '§a lên ' + TIER_META[targetTier].label + '!'), true);
                            event.cancel();
                            return;
                        }
                    }
                }

                if (wornCount === 0 && (!off || off.isEmpty() || !off.id.startsWith('fantasy_armor:'))) {
                    player.displayClientMessage(Text.of('§cHãy mặc giáp Fantasy Armor lên người (hoặc cầm ở tay phụ) rồi chuột phải Ấn!'), true);
                } else {
                    player.displayClientMessage(Text.of('§cKhông có mảnh giáp Fantasy Armor nào ở bậc §f+' + required + '§c để dùng Ấn +' + targetTier + '!'), true);
                }
                player.playSound('minecraft:block.chest.locked', 0.8, 1.0);
                event.cancel();
            });
        })(k);
    }

    // 2. Full-set +5 bonus effects (checks every 20 ticks = 1s)
    const ARMOR_SLOTS = [EquipmentSlot.HEAD, EquipmentSlot.CHEST, EquipmentSlot.LEGS, EquipmentSlot.FEET];
    PlayerEvents.tick(event => {
        let p = event.player;
        if (!p || p.level.isClientSide()) return;
        if (p.age % 20 !== 0) return;

        let setName = null;
        for (let i = 0; i < 4; i++) {
            let st = p.getItemBySlot(ARMOR_SLOTS[i]);
            if (!st || st.isEmpty()) return;
            let sn = extractSetName(st.id);
            if (!sn) return;
            if (getTier(st) < 5) return;
            if (setName === null) setName = sn;
            else if (setName !== sn) return;
        }

        let effects = SET_EFFECTS_PLUS5[setName];
        if (!effects) return;
        for (let j = 0; j < effects.length; j++) {
            let effId = effects[j][0];
            let amp = effects[j][1];
            p.potionEffects.add(effId, 260, amp, false, false);
        }
    });

    console.info('[FantasyArmorSigils] Loaded 5 sigil upgraders & 30 full-set +5 bonuses.');
})();
