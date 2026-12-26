// server_scripts/fantasy_armor/recipes/add_fantasy_armor_tiers.js
// -----------------------------------------------------------------
// Replaces all 120 default fantasy_armor moon_crystal recipes with:
//   +0: Polymorph swap directly from minecraft:iron_* (free fashion!)
//   +0 -> +1: +8 gold_ingot           (§e+1, 10/4,  W22/SA10)
//   +1 -> +2: +1 em + 4 dia + 3 gold  (§a+2, 15/10, W50/SA15)
//   +2 -> +3: +8 diamond              (§b+3, 15/15, W56/SA20)
//   +3 -> +4: +3 neth + 5 gold_apple  (§d+4, 25/20, W60/SA20)
//   +4 -> +5: +nether_star OR heart   (§6§l+5, 35/25, W64/SA20)
// Preserves ALL Enchantments (uncapped / Tool Leveling), RepairCost,
// and resets Damage=0 via global.keepGearNbt!
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('fantasy_armor')) return;
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
    const ListTag = Java.loadClass('net.minecraft.nbt.ListTag');
    const StringTag = Java.loadClass('net.minecraft.nbt.StringTag');

    const SETS = [
        'chess_board_knight', 'crucible_knight', 'dark_cover', 'dark_lord', 'dawncrest',
        'dead_gladiator', 'dragonslayer', 'eclipse_soldier', 'evening_ghost', 'flesh_of_the_feaster',
        'fog_guard', 'forgotten_trace', 'gilded_hunt', 'golden_execution', 'golden_horns',
        'grave_sentinel', 'hero', 'lady_maria', 'malenia', 'old_knight',
        'ornstein', 'redeemer', 'ronin', 'silver_knight', 'spark_of_dawn',
        'sunset_wings', 'thief', 'twinned', 'wandering_wizard', 'wind_worshipper'
    ];
    const SLOTS = ['helmet', 'chestplate', 'leggings', 'boots'];

    const TIER_META = [
        { suffix: '',          color: 'white',        label: '+0 (Sắt)' },
        { suffix: ' §e+1',     color: 'yellow',       label: '+1 (Vàng)' },
        { suffix: ' §a+2',     color: 'green',        label: '+2 (Lục bảo)' },
        { suffix: ' §b+3',     color: 'aqua',         label: '+3 (Kim cương)' },
        { suffix: ' §d+4',     color: 'light_purple', label: '+4 (Netherite)' },
        { suffix: ' §6§l+5',   color: 'gold',         label: '+5 (Endgame)' }
    ];

    function buildTierResult(sourceId, targetId, targetTier) {
        return function (grid, result) {
            let src = grid.find(sourceId);
            if (!src || src.isEmpty()) return result;

            let out = result;
            if (src.hasNBT()) {
                let srcTag = src.nbt.copy();
                srcTag.remove('Damage');
                // Strip previous display so our tier name/lore updates cleanly
                srcTag.remove('display');
                out = result.withNBT(srcTag);
            }

            let tag = out.hasNBT() ? out.nbt.copy() : out.getOrCreateTag();
            tag.putInt('fa_tier', targetTier);

            let meta = TIER_META[targetTier];
            let baseName = Item.of(targetId).displayName.getString();
            let dTag = new CompoundTag();
            dTag.putString('Name', JSON.stringify({ text: baseName + meta.suffix, italic: false }));
            let lore = new ListTag();
            lore.add(StringTag.valueOf(JSON.stringify({ text: 'Bậc thời trang: ' + meta.label, color: meta.color, italic: false })));
            dTag.put('Lore', lore);
            tag.put('display', dTag);

            return out.withNBT(tag);
        };
    }

    function tierIng(itemId, expectedTier) {
        return Item.of(itemId, `{fa_tier:${expectedTier}}`).weakNBT();
    }

    SETS.forEach(setName => {
        SLOTS.forEach(slot => {
            let id = `fantasy_armor:${setName}_${slot}`;
            if (!Item.exists(id)) return;
            let ironId = `minecraft:iron_${slot}`;

            // Remove default moon_crystal smithing recipe
            event.remove({ output: id });

            // +0: Free Polymorph swap directly from iron armor
            event.shapeless(Item.of(id, '{fa_tier:0}'), [ironId])
                .id(`kubejs:fa_swap_${setName}_${slot}`)
                .modifyResult(buildTierResult(ironId, id, 0));

            // +0 -> +1: +8 gold_ingot
            let t0 = tierIng(id, 0);
            event.shaped(Item.of(id, '{fa_tier:1}'), [
                'GGG',
                'GXG',
                'GGG'
            ], { G: 'minecraft:gold_ingot', X: t0 })
                .id(`kubejs:fa_up1_${setName}_${slot}`)
                .modifyResult(buildTierResult(id, id, 1));

            // +1 -> +2: +1 emerald + 4 diamond + 3 gold_ingot
            let t1 = tierIng(id, 1);
            event.shaped(Item.of(id, '{fa_tier:2}'), [
                'DED',
                'GXG',
                'DGD'
            ], {
                E: 'minecraft:emerald',
                D: 'minecraft:diamond',
                G: 'minecraft:gold_ingot',
                X: t1
            })
                .id(`kubejs:fa_up2_${setName}_${slot}`)
                .modifyResult(buildTierResult(id, id, 2));

            // +2 -> +3: +8 diamond
            let t2 = tierIng(id, 2);
            event.shaped(Item.of(id, '{fa_tier:3}'), [
                'DDD',
                'DXD',
                'DDD'
            ], { D: 'minecraft:diamond', X: t2 })
                .id(`kubejs:fa_up3_${setName}_${slot}`)
                .modifyResult(buildTierResult(id, id, 3));

            // +3 -> +4: +3 netherite_ingot + 5 golden_apple
            let t3 = tierIng(id, 3);
            event.shaped(Item.of(id, '{fa_tier:4}'), [
                'ANA',
                'NXN',
                'AAA'
            ], {
                A: 'minecraft:golden_apple',
                N: 'minecraft:netherite_ingot',
                X: t3
            })
                .id(`kubejs:fa_up4_${setName}_${slot}`)
                .modifyResult(buildTierResult(id, id, 4));

            // +4 -> +5: +nether_star OR efn:deepdark_heart
            let t4 = tierIng(id, 4);
            event.shaped(Item.of(id, '{fa_tier:5}'), [
                ' S ',
                ' X ',
                '   '
            ], { S: 'minecraft:nether_star', X: t4 })
                .id(`kubejs:fa_up5_star_${setName}_${slot}`)
                .modifyResult(buildTierResult(id, id, 5));

            if (Platform.isLoaded('efn')) {
                event.shaped(Item.of(id, '{fa_tier:5}'), [
                    ' H ',
                    ' X ',
                    '   '
                ], { H: 'efn:deepdark_heart', X: t4 })
                    .id(`kubejs:fa_up5_heart_${setName}_${slot}`)
                    .modifyResult(buildTierResult(id, id, 5));
            }
        });
    });
});
