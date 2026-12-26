ServerEvents.recipes(event => {
    if (!Platform.isLoaded('simplyswords')) return;

    const TIERS = [
        { name: 'iron', mat: 'minecraft:iron_ingot', nug: 'minecraft:iron_nugget' },
        { name: 'gold', mat: 'minecraft:gold_ingot', nug: 'minecraft:gold_nugget' },
        { name: 'diamond', mat: 'minecraft:diamond', nug: 'minecraft:iron_nugget' }
    ];
    const TIER_NAMES = ['iron', 'gold', 'diamond', 'netherite'];

    // Helper hàm thêm bộ 4 bậc vũ khí chuẩn của Simply Swords
    function add4TierFamily(familyName, stageName, shapePattern, hasNugget) {
        // Xóa công thức gốc
        for (let i = 0; i < TIER_NAMES.length; i++) {
            event.remove({ output: `simplyswords:${TIER_NAMES[i]}_${familyName}` });
        }

        for (let i = 0; i < TIERS.length; i++) {
            let t = TIERS[i];
            let keys = { '#': 'minecraft:stick', 'X': t.mat };
            if (hasNugget) keys['Y'] = t.nug;
            event.shaped(`simplyswords:${t.name}_${familyName}`, shapePattern, keys)
                .id(`kubejs:craft_simplyswords_${t.name}_${familyName}`)
                .stage(stageName);
        }

        // Netherite smithing/craft
        event.shapeless(`simplyswords:netherite_${familyName}`, [
            `simplyswords:diamond_${familyName}`,
            'minecraft:netherite_ingot'
        ]).id(`kubejs:craft_simplyswords_netherite_${familyName}`).stage(stageName);
    }

    // 1. Chakram (Rank 7)
    add4TierFamily('chakram', 'stage_craft_simplyswords_chakram', ['YXY', 'X X', 'Y#Y'], true);

    // 2. Claymore (Rank 8)
    add4TierFamily('claymore', 'stage_craft_simplyswords_claymore', [' YX', 'YXY', '#Y '], true);

    // 3. Cutlass (Rank 8)
    add4TierFamily('cutlass', 'stage_craft_simplyswords_cutlass', [' Y ', 'XX ', '#  '], true);

    // 4. Glaive (Rank 8)
    add4TierFamily('glaive', 'stage_craft_simplyswords_glaive', ['  X', ' #X', '#  '], false);

    // 5. Greataxe (Rank 6)
    add4TierFamily('greataxe', 'stage_craft_simplyswords_greataxe', ['XXX', 'Y#Y', ' # '], true);

    // 6. Greathammer (Rank 8)
    add4TierFamily('greathammer', 'stage_craft_simplyswords_greathammer', ['XXX', 'YYY', ' # '], true);

    // 7. Halberd (Rank 6)
    add4TierFamily('halberd', 'stage_craft_simplyswords_halberd', [' XY', 'X#X', '#  '], true);

    // 8. Katana (Rank 8)
    add4TierFamily('katana', 'stage_craft_simplyswords_katana', ['  X', ' #X', '#  '], false);

    // 9. Longsword (Rank 8)
    add4TierFamily('longsword', 'stage_craft_simplyswords_longsword', ['#  ', ' X ', '  X'], false);

    // 10. Rapier (Rank 7)
    add4TierFamily('rapier', 'stage_craft_simplyswords_rapier', ['  X', ' X ', '#  '], false);

    // 11. Scythe (Rank 8)
    add4TierFamily('scythe', 'stage_craft_simplyswords_scythe', ['XX#', 'X# ', '#  '], false);

    // 12. Spear (Rank 7)
    add4TierFamily('spear', 'stage_craft_simplyswords_spear', ['  X', ' # ', '#  '], false);

    // 13. Twinblade (Rank 9)
    add4TierFamily('twinblade', 'stage_craft_simplyswords_twinblade', ['  X', ' # ', 'X  '], false);

    // 14. Warglaive (Rank 8)
    add4TierFamily('warglaive', 'stage_craft_simplyswords_warglaive', [' Y ', 'X#X', '   '], true);

    // 15. Sword on a Stick (Rank 7): 1 Sắt Nén + 1 Dây Chỉ + 1 Que
    event.remove({ output: 'simplyswords:sword_on_a_stick' });
    event.shaped('simplyswords:sword_on_a_stick', [
        ' C ',
        ' L ',
        ' S '
    ], {
        C: 'kubejs:compressed_iron_ingot',
        L: 'minecraft:string',
        S: 'minecraft:stick'
    }).id('kubejs:craft_simplyswords_sword_on_a_stick').stage('stage_craft_simplyswords_sword_on_a_stick');

    // 16. Dormant Relic (Rank 8): 2 Sắt Nén + 3 Vàng
    const relics = [
        'simplyswords:dormant_relic',
        'simplyswords:righteous_relic',
        'simplyswords:tainted_relic',
        'simplyswords:sunfire',
        'simplyswords:harbinger'
    ];
    for (let i = 0; i < relics.length; i++) {
        event.remove({ output: relics[i] });
    }

    event.shaped('simplyswords:dormant_relic', [
        ' G ',
        'GCG',
        ' C '
    ], {
        G: 'minecraft:gold_ingot',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_simplyswords_dormant_relic').stage('stage_craft_simplyswords_dormant_relic');
});
