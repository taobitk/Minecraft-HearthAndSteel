// priority: -50
// startup_scripts/food/overhaul_food_stats.js
// -----------------------------------------------------------------
// FES (Food Effort Score) Food Overhaul across Vanilla + Farmer's Delight + Aquaculture:
//   - T1 (<2.0), T2 (2.0-3.5), T3 (3.5-5.5): NO combat buffs (fixes steak/golden_carrot inflation)
//   - T4 (5.5-8.0): Lv1 buffs ONLY (Resistance capped at Lv1), duration 2.0-3.5 min by FES
//   - T5 (>8.0 Feasts): Lv2 buffs (Resistance still capped at Lv1), duration 3.5-5.0 min by FES
//   - Golden Apple & Enchanted Golden Apple: UNTOUCHED per spec!
// -----------------------------------------------------------------

ItemEvents.modification(event => {
    const M = 20 * 60; // ticks per minute
    const FoodPropsBuilder = Java.loadClass('net.minecraft.world.food.FoodProperties$Builder');
    const MobEffectInstance = Java.loadClass('net.minecraft.world.effect.MobEffectInstance');
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
    const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');

    function setFood(id, hunger, satPoints, opts) {
        if (!Item.exists(id)) return;
        opts = opts || {};
        let satMod = satPoints / (2.0 * hunger);
        event.modify(id, item => {
            let b = new FoodPropsBuilder()
                .nutrition(hunger)
                .saturationMod(satMod);
            if (opts.meat) b = b.meat();
            if (opts.fast) b = b.fast();
            if (opts.alwaysEat) b = b.alwaysEat();
            if (opts.effects) {
                for (let i = 0; i < opts.effects.length; i++) {
                    let ef = opts.effects[i];
                    let effId = ef[0];
                    let durTicks = Math.round(ef[1] * M);
                    let amp = ef[2] || 0;
                    b = b.effect(() => {
                        let mobEff = ForgeRegistries.MOB_EFFECTS.getValue(new ResourceLocation(effId));
                        return mobEff ? new MobEffectInstance(mobEff, durTicks, amp) : null;
                    }, 1.0);
                }
            }
            item.overrideFood(b.build());
        });
    }

    // =============================================================
    // T1 (FES < 2.0): An nhanh / song — 0 buff
    // =============================================================
    setFood('minecraft:apple', 3, 1.8);
    setFood('minecraft:melon_slice', 2, 1.2);
    setFood('minecraft:sweet_berries', 2, 1.0);
    setFood('minecraft:glow_berries', 2, 1.2);
    setFood('minecraft:carrot', 3, 1.8);
    setFood('minecraft:potato', 2, 1.0);
    setFood('minecraft:beetroot', 2, 1.2);
    setFood('farmersdelight:cabbage', 2, 1.2);
    setFood('farmersdelight:cabbage_leaf', 1, 0.8, { fast: true });
    setFood('farmersdelight:tomato', 2, 1.4);
    setFood('farmersdelight:onion', 2, 1.2);
    setFood('farmersdelight:pumpkin_slice', 2, 1.2);

    // =============================================================
    // T2 (FES 2.0 - 3.5): Nau don / so che — 0 buff (giam lam phat thit)
    // =============================================================
    setFood('minecraft:bread', 5, 5.5);
    setFood('minecraft:baked_potato', 5, 5.0);
    setFood('minecraft:cooked_beef', 6, 6.4, { meat: true });       // down from 8 / 12.8
    setFood('minecraft:cooked_porkchop', 6, 6.4, { meat: true });   // down from 8 / 12.8
    setFood('minecraft:cooked_mutton', 5, 5.5, { meat: true });     // down from 6 / 9.6
    setFood('minecraft:cooked_chicken', 5, 5.0, { meat: true });
    setFood('minecraft:cooked_rabbit', 5, 5.5, { meat: true });
    setFood('minecraft:cooked_cod', 5, 5.0);
    setFood('minecraft:cooked_salmon', 5, 5.5);
    setFood('minecraft:dried_kelp', 2, 1.5, { fast: true });
    setFood('minecraft:cookie', 2, 1.4, { fast: true });

    setFood('farmersdelight:cooked_rice', 4, 4.8);
    setFood('farmersdelight:fried_egg', 4, 4.8, { fast: true });
    setFood('farmersdelight:cooked_bacon', 4, 4.8, { meat: true, fast: true });
    setFood('farmersdelight:cooked_chicken_cuts', 4, 4.4, { meat: true, fast: true });
    setFood('farmersdelight:cooked_mutton_chops', 4, 4.8, { meat: true, fast: true });
    setFood('farmersdelight:cooked_cod_slice', 3, 3.6, { fast: true });
    setFood('farmersdelight:cooked_salmon_slice', 4, 4.4, { fast: true });
    setFood('farmersdelight:beef_patty', 5, 5.5, { meat: true });
    setFood('farmersdelight:smoked_ham', 6, 6.4, { meat: true });
    setFood('farmersdelight:bone_broth', 4, 4.8);
    setFood('farmersdelight:tomato_sauce', 3, 3.2);
    setFood('aquaculture:fish_fillet_cooked', 5, 5.2);

    // =============================================================
    // T3 (FES 3.5 - 5.5): Ghep ban / an vat / sushi — 0 combat buff
    // =============================================================
    setFood('minecraft:golden_carrot', 6, 7.2); // down from 6 / 14.4
    setFood('minecraft:beetroot_soup', 6, 7.2);
    setFood('minecraft:mushroom_stew', 6, 7.2);
    setFood('minecraft:pumpkin_pie', 7, 7.8);

    setFood('farmersdelight:stuffed_potato', 7, 8.4);
    setFood('farmersdelight:dumplings', 7, 8.4, { meat: true });
    setFood('farmersdelight:cabbage_rolls', 6, 7.5, { meat: true });
    setFood('farmersdelight:egg_sandwich', 7, 8.0);
    setFood('farmersdelight:chicken_sandwich', 8, 8.8, { meat: true });
    setFood('farmersdelight:bacon_sandwich', 8, 8.8, { meat: true });
    setFood('farmersdelight:hamburger', 8, 9.2, { meat: true });
    setFood('farmersdelight:mutton_wrap', 8, 9.0, { meat: true });
    setFood('farmersdelight:cod_roll', 6, 7.2);
    setFood('farmersdelight:salmon_roll', 7, 8.0);
    setFood('farmersdelight:kelp_roll', 8, 8.8);
    setFood('farmersdelight:kelp_roll_slice', 4, 4.4, { fast: true });
    setFood('farmersdelight:grilled_salmon', 8, 9.2);
    setFood('farmersdelight:fruit_salad', 6, 7.2);
    setFood('farmersdelight:mixed_salad', 6, 7.2);
    setFood('farmersdelight:nether_salad', 6, 7.6);
    setFood('farmersdelight:apple_pie_slice', 4, 4.8, { fast: true });
    setFood('farmersdelight:chocolate_pie_slice', 5, 5.5, { fast: true });
    setFood('farmersdelight:sweet_berry_cheesecake_slice', 5, 5.5, { fast: true });
    setFood('farmersdelight:cake_slice', 4, 4.8, { fast: true });
    setFood('farmersdelight:honey_cookie', 3, 3.6, { fast: true });
    setFood('farmersdelight:sweet_berry_cookie', 3, 3.2, { fast: true });
    setFood('farmersdelight:melon_popsicle', 3, 3.2, { fast: true });
    setFood('aquaculture:sushi', 7, 8.2);

    // =============================================================
    // T4 (FES 5.5 - 8.0): Dac san Noi nau — Buff Lv1 ONLY (max Res I), 2.0-3.5m
    // =============================================================
    setFood('farmersdelight:vegetable_soup', 8, 10.4, {
        alwaysEat: true,
        effects: [
            ['minecraft:regeneration', 2.0, 0],
            ['farmersdelight:comfort', 2.5, 0]
        ]
    });
    setFood('farmersdelight:onion_soup', 8, 10.4, {
        alwaysEat: true,
        effects: [
            ['food_overhaul:vitality', 2.5, 0],
            ['farmersdelight:comfort', 2.5, 0]
        ]
    });
    setFood('farmersdelight:pumpkin_soup', 9, 10.8, {
        alwaysEat: true,
        effects: [
            ['food_overhaul:fortify', 2.5, 0],
            ['farmersdelight:comfort', 2.5, 0]
        ]
    });
    setFood('farmersdelight:mushroom_rice', 9, 10.8, {
        alwaysEat: true,
        effects: [
            ['minecraft:regeneration', 2.5, 0],
            ['food_overhaul:venom_ward', 2.5, 0],
            ['farmersdelight:nourishment', 3.0, 0]
        ]
    });
    setFood('farmersdelight:noodle_soup', 9, 10.8, {
        alwaysEat: true,
        effects: [
            ['minecraft:speed', 2.5, 0],
            ['farmersdelight:comfort', 3.0, 0]
        ]
    });
    setFood('farmersdelight:fried_rice', 9, 11.0, {
        alwaysEat: true,
        effects: [
            ['minecraft:speed', 2.5, 0],
            ['minecraft:haste', 2.5, 0],
            ['farmersdelight:nourishment', 3.0, 0]
        ]
    });
    setFood('farmersdelight:chicken_soup', 9, 11.2, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:speed', 3.0, 0],
            ['minecraft:regeneration', 3.0, 0],
            ['farmersdelight:comfort', 3.0, 0]
        ]
    });
    setFood('farmersdelight:ratatouille', 9, 11.2, {
        alwaysEat: true,
        effects: [
            ['food_overhaul:vitality', 3.0, 0],
            ['food_overhaul:venom_ward', 3.0, 0],
            ['farmersdelight:nourishment', 3.0, 0]
        ]
    });
    setFood('farmersdelight:bacon_and_eggs', 9, 10.8, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 2.5, 0],
            ['minecraft:haste', 2.5, 0],
            ['farmersdelight:nourishment', 2.5, 0]
        ]
    });
    setFood('farmersdelight:steak_and_potatoes', 10, 11.6, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 3.0, 0],
            ['food_overhaul:vitality', 3.0, 0],
            ['farmersdelight:nourishment', 3.0, 0]
        ]
    });
    setFood('farmersdelight:roasted_mutton_chops', 10, 11.6, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 3.0, 0],
            ['food_overhaul:fortify', 3.0, 0],
            ['farmersdelight:nourishment', 3.0, 0]
        ]
    });
    setFood('farmersdelight:beef_stew', 10, 12.0, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 3.5, 0],
            ['food_overhaul:fortify', 3.5, 0],
            ['farmersdelight:nourishment', 3.5, 0]
        ]
    });
    setFood('farmersdelight:pasta_with_meatballs', 10, 12.0, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 3.5, 0],
            ['minecraft:speed', 3.5, 0],
            ['farmersdelight:nourishment', 3.5, 0]
        ]
    });
    setFood('farmersdelight:pasta_with_mutton_chop', 10, 12.0, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 3.5, 0],
            ['food_overhaul:vitality', 3.5, 0],
            ['farmersdelight:nourishment', 3.5, 0]
        ]
    });
    setFood('minecraft:rabbit_stew', 10, 11.6, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:speed', 3.0, 0],
            ['minecraft:jump_boost', 3.0, 0],
            ['minecraft:resistance', 3.0, 0], // capped Lv1!
            ['farmersdelight:comfort', 3.0, 0]
        ]
    });
    setFood('farmersdelight:apple_cider', 4, 4.8, {
        alwaysEat: true,
        effects: [
            ['minecraft:speed', 2.5, 0],
            ['minecraft:haste', 2.5, 0]
        ]
    });
    setFood('farmersdelight:hot_cocoa', 4, 4.8, {
        alwaysEat: true,
        effects: [
            ['food_overhaul:venom_ward', 2.5, 0],
            ['food_overhaul:wither_ward', 2.5, 0]
        ]
    });
    setFood('farmersdelight:glow_berry_custard', 6, 7.2, {
        alwaysEat: true,
        effects: [
            ['minecraft:night_vision', 3.0, 0],
            ['food_overhaul:fortify', 3.0, 0],
            ['farmersdelight:comfort', 3.0, 0]
        ]
    });

    // Common Seafood Cooking Pot dishes (FD + Seafood)
    setFood('farmersdelight:baked_cod_stew', 10, 11.6, {
        alwaysEat: true,
        effects: [
            ['minecraft:water_breathing', 3.0, 0],
            ['minecraft:resistance', 3.0, 0],
            ['farmersdelight:comfort', 3.0, 0]
        ]
    });
    setFood('farmersdelight:fish_stew', 10, 11.6, {
        alwaysEat: true,
        effects: [
            ['minecraft:water_breathing', 3.0, 0],
            ['minecraft:resistance', 3.0, 0],
            ['minecraft:haste', 3.0, 0],
            ['farmersdelight:nourishment', 3.0, 0]
        ]
    });
    setFood('farmersdelight:squid_ink_pasta', 11, 12.8, {
        alwaysEat: true,
        effects: [
            ['minecraft:strength', 3.5, 0],
            ['minecraft:speed', 3.5, 0],
            ['minecraft:night_vision', 3.5, 0],
            ['farmersdelight:nourishment', 3.5, 0]
        ]
    });
    setFood('aquaculture:turtle_soup', 11, 13.0, {
        alwaysEat: true,
        effects: [
            ['minecraft:resistance', 3.5, 0],
            ['food_overhaul:fortify', 3.5, 0],
            ['food_overhaul:venom_ward', 3.5, 0]
        ]
    });

    // =============================================================
    // T5 (FES > 8.0): Mon Tiec Feast — Buff Lv2 (Res capped Lv1!), 3.5-5.0m
    // =============================================================
    setFood('farmersdelight:roast_chicken', 12, 14.4, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:speed', 4.0, 1],
            ['minecraft:haste', 4.0, 1],
            ['minecraft:regeneration', 4.0, 0],
            ['farmersdelight:comfort', 4.0, 0]
        ]
    });
    setFood('farmersdelight:honey_glazed_ham', 14, 15.6, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 4.5, 1],
            ['food_overhaul:vitality', 4.5, 1],
            ['farmersdelight:nourishment', 4.5, 0]
        ]
    });
    setFood('farmersdelight:shepherds_pie', 14, 15.6, {
        meat: true, alwaysEat: true,
        effects: [
            ['minecraft:strength', 4.5, 1],
            ['food_overhaul:fortify', 4.5, 1],
            ['farmersdelight:comfort', 4.5, 0]
        ]
    });
    setFood('farmersdelight:stuffed_pumpkin', 14, 16.0, {
        alwaysEat: true,
        effects: [
            ['food_overhaul:vitality', 5.0, 1],
            ['minecraft:resistance', 5.0, 0], // strictly capped Lv1!
            ['food_overhaul:venom_ward', 5.0, 0],
            ['farmersdelight:comfort', 5.0, 0]
        ]
    });

    console.info('[FoodOverhaul] Applied FES T1-T5 food stats & buffs (golden_apple / enchanted_golden_apple untouched).');
});
