// client_scripts/food_tier_tooltips.js
// Adds crisp tier & buff info tooltips to T4/T5 and Seafood dishes.

ItemEvents.tooltip(event => {
    const HINTS = {
        'farmersdelight:vegetable_soup': '§7[T3 Bữa Ăn · 2.5p] Comfort',
        'farmersdelight:onion_soup': '§a[T4 · 2.5p] §7Tăng Máu I (+4 HP) + Comfort',
        'farmersdelight:pumpkin_soup': '§a[T4 · 2.5p] §7Tăng Giáp I (+4 ARM) + Comfort',
        'farmersdelight:mushroom_rice': '§a[T4 · 2.5p] §7Regen I + Kháng Độc + Nourishment',
        'farmersdelight:noodle_soup': '§a[T4 · 2.5p] §7Speed I + Comfort',
        'farmersdelight:fried_rice': '§a[T4 · 2.5p] §7Speed I + Haste I + Nourishment',
        'farmersdelight:chicken_soup': '§a[T4 · 2.0p] §7Speed I + Regen I (1.5p) + Comfort (cần Vàng vụn)',
        'farmersdelight:ratatouille': '§a[T4 · 3.0p] §7Tăng Máu I (+4 HP) + Kháng Độc + Nourishment',
        'farmersdelight:bacon_and_eggs': '§7[T3 Bữa Ăn · 2.5p] Nourishment',
        'farmersdelight:steak_and_potatoes': '§7[T3 Bữa Ăn · 3.0p] Nourishment',
        'farmersdelight:roasted_mutton_chops': '§7[T3 Bữa Ăn · 3.0p] Nourishment',
        'farmersdelight:beef_stew': '§a[T4 · 2.0p] §7Strength I + Tăng Giáp I + Nourishment (cần Vàng)',
        'farmersdelight:pasta_with_meatballs': '§a[T4 · 3.5p] §7Strength I + Speed I + Nourishment',
        'farmersdelight:pasta_with_mutton_chop': '§a[T4 · 3.5p] §7Strength I + Tăng Máu I (+4 HP) + Nourishment',
        'minecraft:rabbit_stew': '§a[T4 · 2.0p] §7Speed I + Jump I + Resistance I (1.5p) + Comfort (cần Vàng)',
        'farmersdelight:apple_cider': '§7[T3 Bữa Ăn · 2.5p] Comfort',
        'farmersdelight:hot_cocoa': '§a[T4 · 2.5p] §7Kháng Độc + Kháng Khô Héo',
        'farmersdelight:glow_berry_custard': '§a[T4 · 3.0p] §7Night Vision + Tăng Giáp I + Comfort',
        'farmersdelight:baked_cod_stew': '§b[Hải Sản T4 · 3.0p] §7Water Breathing + Resistance I + Comfort',
        'farmersdelight:fish_stew': '§b[Hải Sản T4 · 3.0p] §7Water Breathing + Resistance I + Haste I + Nourishment',
        'farmersdelight:squid_ink_pasta': '§b[Hải Sản T4 · 3.5p] §7Strength I + Speed I + Night Vision + Nourishment',
        'aquaculture:turtle_soup': '§b[Hải Sản Hiếm · 3.5p] §7Resistance I + Tăng Giáp I + Kháng Độc',
        'farmersdelight:roast_chicken': '§a[T4 Tiệc · 2.5p] §7Speed I + Haste I + Regen I (2p) + Comfort (nấu nồi + Mật ong)',
        'farmersdelight:honey_glazed_ham': '§6[T5 Tiệc · 4.5p] §eStrength II + Tăng Máu II (+8 HP) + Nourishment',
        'farmersdelight:shepherds_pie': '§a[T4 Tiệc · 2.5p] §7Strength I + Tăng Giáp I + Comfort (nấu nồi + Vàng)',
        'farmersdelight:stuffed_pumpkin': '§a[T4 Tiệc · 3.0p] §7Tăng Máu I + Resistance I (2p) + Kháng Độc + Comfort (cần Vàng)'
    };

    Object.keys(HINTS).forEach(id => {
        if (!Item.exists(id)) return;
        event.add(id, HINTS[id]);
    });
});
