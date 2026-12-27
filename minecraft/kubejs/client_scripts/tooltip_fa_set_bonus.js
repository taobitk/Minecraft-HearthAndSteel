// client_scripts/tooltip_fa_set_bonus.js
// Shows the exact full-set +5 bonus effects on every Fantasy Armor piece tooltip.

ItemEvents.tooltip(event => {
    const EFFECT_NAMES = {
        'minecraft:strength': 'Sức Mạnh',
        'minecraft:resistance': 'Kháng Cự',
        'minecraft:fire_resistance': 'Kháng Lửa',
        'minecraft:regeneration': 'Hồi Máu',
        'minecraft:haste': 'Đào Nhanh',
        'minecraft:jump_boost': 'Nhảy Cao',
        'minecraft:water_breathing': 'Thở Dưới Nước',
        'minecraft:night_vision': 'Nhìn Trong Đêm',
        'minecraft:luck': 'May Mắn'
    };

    const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

    const SET_EFFECTS = {
        eclipse_soldier: [['minecraft:strength', 0], ['minecraft:resistance', 0]],
        dragonslayer: [['minecraft:strength', 0], ['minecraft:fire_resistance', 0]],
        hero: [['minecraft:regeneration', 0]],
        golden_horns: [['minecraft:haste', 1]],
        thief: [['minecraft:jump_boost', 0]],
        wandering_wizard: [['minecraft:water_breathing', 0], ['minecraft:night_vision', 0], ['minecraft:fire_resistance', 0]],
        chess_board_knight: [['minecraft:haste', 0], ['minecraft:regeneration', 0], ['minecraft:strength', 0]],
        dark_lord: [['minecraft:strength', 0], ['minecraft:night_vision', 0], ['minecraft:fire_resistance', 0]],
        sunset_wings: [['minecraft:jump_boost', 0]],
        fog_guard: [['minecraft:fire_resistance', 0], ['minecraft:resistance', 0]],
        dark_cover: [['minecraft:regeneration', 0], ['minecraft:strength', 0]],
        spark_of_dawn: [['minecraft:night_vision', 0], ['minecraft:fire_resistance', 0]],
        golden_execution: [['minecraft:strength', 0]],
        forgotten_trace: [['minecraft:haste', 0], ['minecraft:regeneration', 0]],
        redeemer: [['minecraft:strength', 0], ['minecraft:fire_resistance', 0]],
        twinned: [['minecraft:regeneration', 0], ['minecraft:haste', 1]],
        gilded_hunt: [['minecraft:jump_boost', 0], ['minecraft:strength', 0]],
        lady_maria: [['minecraft:strength', 0], ['minecraft:regeneration', 0]],
        crucible_knight: [['minecraft:fire_resistance', 0], ['minecraft:regeneration', 0]],
        evening_ghost: [['minecraft:regeneration', 0], ['minecraft:night_vision', 0]],
        ronin: [['minecraft:jump_boost', 0]],
        malenia: [['minecraft:regeneration', 0]],
        old_knight: [['minecraft:strength', 0], ['minecraft:resistance', 0]],
        silver_knight: [['minecraft:luck', 0], ['minecraft:strength', 0]],
        dead_gladiator: [['minecraft:regeneration', 0]],
        flesh_of_the_feaster: [['minecraft:resistance', 0]],
        wind_worshipper: [['minecraft:jump_boost', 0]],
        grave_sentinel: [['minecraft:strength', 0], ['minecraft:fire_resistance', 0]],
        ornstein: [['minecraft:regeneration', 0], ['minecraft:resistance', 0]],
        dawncrest: [['minecraft:regeneration', 0], ['minecraft:fire_resistance', 0]]
    };

    const SLOTS = ['helmet', 'chestplate', 'leggings', 'boots'];

    Object.keys(SET_EFFECTS).forEach(setName => {
        let label = SET_EFFECTS[setName]
            .map(([id, amp]) => (EFFECT_NAMES[id] || id) + ' ' + (ROMAN[amp] || (amp + 1)))
            .join(', ');

        SLOTS.forEach(slot => {
            let itemId = 'fantasy_armor:' + setName + '_' + slot;
            if (!Item.exists(itemId)) return;
            event.addAdvanced(itemId, (item, advanced, text) => {
                text.add(Text.of('§6★ Khi đủ 4/4 món +5: §e' + label));
                text.add(Text.of('§7Cường hóa: mặc lên người rồi chuột phải Ấn +1 → +5'));
            });
        });
    });
});
