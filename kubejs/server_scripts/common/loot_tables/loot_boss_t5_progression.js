// server_scripts/common/loot_tables/loot_boss_t5_progression.js
// -----------------------------------------------------------------
// Hệ thống loot Boss theo đúng cấp máu (HP):
//   1. minecraft:warden (1,500 HP): chắc chắn rơi 1 efn:deepdark_heart (Tim Warden)
//   2. 10 Boss epic_mobs + Arachne (1,600) + Leonidas (1,500):
//      - 100% rơi đúng 1 vũ khí thuộc Nhóm 2 (T5 Chuẩn) chia theo 3 tầng HP
//        (Boss 800 máu KHÔNG bao giờ rơi đồ của Boss 1,800 máu!)
//      - Kèm lượng vừa phải Kim Cương + Netherite theo tầng.
// -----------------------------------------------------------------

LootJS.modifiers(event => {
    // 1. Warden -> chắc chắn rơi 1 efn:deepdark_heart (Tim Warden)
    if (Platform.isLoaded('efn') && Item.exists('efn:deepdark_heart')) {
        event.addEntityLootModifier('minecraft:warden')
            .removeLoot(['efn:deepdark_heart'])
            .addLoot('efn:deepdark_heart');
    }

    const filterValid = (ids) => {
        const out = [];
        ids.forEach(id => {
            if (Item.exists(id)) out.push(Item.of(id, 1));
        });
        return out;
    };

    // --- Tầng Boss Nhẹ (800-850 HP) ---
    const BOSS_LIGHT = [
        'epic_mobs:karin',
        'epic_mobs:phoenix_fight',
        'epic_mobs:bronzer',
        'epic_mobs:frost_knight',
        'epic_mobs:the_knight'
    ];
    const POOL_LIGHT = filterValid([
        'refm:enderite_rapier',
        'refm:oceanite_rapier',
        'refm:witherite_rapier',
        'epic_mobs:frost_reaper',
        'epic_mobs:frostbore',
        'epic_mobs:ruby_edge',
        'epic_mobs:frost_piercer',
        'epic_mobs:radiant_stabber'
    ]);

    // --- Tầng Boss Trung (1,200-1,300 HP) ---
    const BOSS_MID = [
        'epic_mobs:black_hat',
        'epic_mobs:infernal_fight',
        'epic_mobs:frost_marshall_fight',
        'epic_mobs:tech_knight'
    ];
    const POOL_MID = filterValid([
        'efn:broadblade',
        'wom:solar',
        'wom:napoleon'
    ]);

    // --- Tầng Boss Đỉnh (1,500-1,800 HP) ---
    const BOSS_TOP = [
        'epic_mobs:frost_knight_reborn',
        'epicfight_arachne:arachne',
        'epicfight_leonidas:leonidas'
    ];
    const POOL_TOP = filterValid([
        'efn:crescent_moon',
        'efn:meen_spear',
        'epicfight_dd:iudex_gundyr_halberd',
        'epic_mobs:pendragon_sword',
        'wom:blackstar',
        'wom:tormented_mind'
    ]);

    BOSS_LIGHT.forEach(boss => {
        if (POOL_LIGHT.length > 0) {
            event.addEntityLootModifier(boss).randomChance(0.25).addWeightedLoot(POOL_LIGHT);
        }
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:diamond', 2).withChance(50),
            Item.of('minecraft:diamond', 3).withChance(35),
            Item.of('minecraft:diamond', 4).withChance(15)
        ]);
        event.addEntityLootModifier(boss).addLoot('minecraft:netherite_ingot');
    });

    BOSS_MID.forEach(boss => {
        if (POOL_MID.length > 0) {
            event.addEntityLootModifier(boss).randomChance(0.25).addWeightedLoot(POOL_MID);
        }
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:diamond', 4).withChance(50),
            Item.of('minecraft:diamond', 5).withChance(35),
            Item.of('minecraft:diamond', 6).withChance(15)
        ]);
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:netherite_ingot', 1).withChance(50),
            Item.of('minecraft:netherite_ingot', 2).withChance(50)
        ]);
    });

    BOSS_TOP.forEach(boss => {
        if (POOL_TOP.length > 0) {
            event.addEntityLootModifier(boss).randomChance(0.25).addWeightedLoot(POOL_TOP);
        }
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:diamond', 6).withChance(45),
            Item.of('minecraft:diamond', 7).withChance(35),
            Item.of('minecraft:diamond', 8).withChance(20)
        ]);
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:netherite_ingot', 2).withChance(65),
            Item.of('minecraft:netherite_ingot', 3).withChance(35)
        ]);
    });

    // --- Repeatable drops for 8 main efnbossesvjakr Legendary Bosses (1-2 Netherite + 3-5 Diamond) ---
    const EFN_LEGEND_BOSSES = [
        'efnbossesvjakr:sung_jinwoo_la_phase_2',
        'efnbossesvjakr:raidenphase_3la',
        'efnbossesvjakr:jetstream_samla',
        'efnbossesvjakr:vergil_la',
        'efnbossesvjakr:kratos_la',
        'efnbossesvjakr:the_knave_la',
        'efnbossesvjakr:sekiro',
        'efnbossesvjakr:souloftheabyss'
    ];
    EFN_LEGEND_BOSSES.forEach(boss => {
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:diamond', 3).withChance(40),
            Item.of('minecraft:diamond', 4).withChance(35),
            Item.of('minecraft:diamond', 5).withChance(25)
        ]);
        event.addEntityLootModifier(boss).addWeightedLoot([
            Item.of('minecraft:netherite_ingot', 1).withChance(55),
            Item.of('minecraft:netherite_ingot', 2).withChance(45)
        ]);
    });

    console.info('[BossT5Loot] Loaded (light=' + POOL_LIGHT.length + ', mid=' + POOL_MID.length + ', top=' + POOL_TOP.length + ', efnLegend=' + EFN_LEGEND_BOSSES.length + ').');
});
