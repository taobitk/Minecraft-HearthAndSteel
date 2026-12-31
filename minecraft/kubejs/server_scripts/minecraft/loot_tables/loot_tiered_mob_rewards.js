// server_scripts/minecraft/loot_tables/loot_tiered_mob_rewards.js
// -----------------------------------------------------------------
// Thưởng loot bổ sung theo 3 nhóm sức mạnh (khớp InControl spawn.json)
// Bám sát kinh tế pack (Wither 1800 HP; T2/T3 chỉ 0-1 compressed_iron):
//   - KHÔNG thêm nether_star, netherite_ingot, totem hay echo_shard.
//   - Nhóm Mini-boss & Boss: thêm 20% rơi 1 vũ khí khá (Boss > Mini-boss,
//     chưa tới T5 endgame).
// -----------------------------------------------------------------

LootJS.modifiers(event => {
    const ELITE_MOBS = [
        'wom:lycanth',
        'wom:hollow',
        'tkvm_undead:brigandine_zombie',
        'unique_mobs:armored_zombie',
        'unique_mobs:enraged_enderman',
        'unique_mobs:assassin_enderman',
        'unique_mobs:ender_skeleton',
        'unique_mobs:wither_zombie'
    ];

    const MINI_BOSS_MOBS = [
        'tkvm_undead:ironclad_zombie',
        'tkvm_undead:reaper',
        'wom:saulomonk',
        'wom:evil_skeleton'
    ];

    const BOSS_MOBS = [
        'efnbossesvjakr:thevanguardblackhand',
        'epic_mobs:mutant'
    ];

    // 20% weapon pool - Mini-boss (Rank 6-7, ~9.6-12.0 DPS)
    const MINI_WEAPON_IDS = [
        'epicfight:diamond_longsword',
        'epicfight_dd:diamond_halberd',
        'epicfight_dd:diamond_battlestaff',
        'epicfight_dd:scythe',
        'epicfight_dd:war_sickle',
        'epicfight_dd:nailbat',
        'epicfight_dd:diamond_florett',
        'epicfight_dd:diamond_messer',
        'epicfight_dd:diamond_light_greatsword'
    ];

    // 20% weapon pool - Boss (Rank 8-9, ~12.0-15.05 DPS, mạnh hơn Mini-boss, chưa tới T5)
    const BOSS_WEAPON_IDS = [
        'epicfight_dd:hookclaws',
        'epicfight_dd:revenant',
        'epicfight_dd:saber',
        'epicfight_dd:vitreus',
        'epicfight_dd:diamond_sickle',
        'epicfight_dd:twinblade',
        'epicfight_dd:netherite_light_greatsword',
        'epicfight_dd:netherite_messer',
        'epicfight_dd:nightingale',
        'epicfight_dd:netherite_sickle',
        'epicfight_dd:blood_knife'
    ];

    const makeWeaponEntries = (ids) => {
        const out = [];
        ids.forEach(id => {
            if (Item.exists(id)) out.push(Item.of(id, 1));
        });
        return out;
    };

    const miniWeaponEntries = makeWeaponEntries(MINI_WEAPON_IDS);
    const bossWeaponEntries = makeWeaponEntries(BOSS_WEAPON_IDS);

    // =================================================================
    // 2. TINH ANH (ELITE - HP 40-60) -> 3-4 đồng (không trùng bảng thường)
    // =================================================================
    ELITE_MOBS.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot(['minecraft:copper_ingot'])
            .addWeightedLoot([
                Item.of('minecraft:copper_ingot', 3).withChance(60),
                Item.of('minecraft:copper_ingot', 4).withChance(40)
            ]);

        event.addEntityLootModifier(mob)
            .randomChance(0.35)
            .addWeightedLoot([
                Item.of('minecraft:iron_nugget', 1),
                Item.of('minecraft:iron_nugget', 2)
            ]);

        event.addEntityLootModifier(mob)
            .randomChance(0.15)
            .addLoot('minecraft:iron_ingot');

        event.addEntityLootModifier(mob)
            .randomChance(0.01)
            .addLoot('kubejs:common_scroll');
    });

    // =================================================================
    // 3. MINI-BOSS (HP 80-120) -> 3-4 đồng + thưởng cũ
    // =================================================================
    MINI_BOSS_MOBS.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot(['minecraft:copper_ingot'])
            .addWeightedLoot([
                Item.of('minecraft:copper_ingot', 3).withChance(60),
                Item.of('minecraft:copper_ingot', 4).withChance(40)
            ]);

        event.addEntityLootModifier(mob)
            .addLoot(LootEntry.of('minecraft:iron_ingot').limitCount(1, 2));

        event.addEntityLootModifier(mob)
            .randomChance(0.35)
            .addLoot('minecraft:gold_ingot');

        event.addEntityLootModifier(mob)
            .randomChance(0.12)
            .addLoot('kubejs:compressed_iron_ingot');

        event.addEntityLootModifier(mob)
            .randomChance(0.05)
            .addLoot('kubejs:common_scroll');

        event.addEntityLootModifier(mob)
            .randomChance(0.02)
            .addLoot('minecraft:diamond');

        if (miniWeaponEntries.length > 0) {
            event.addEntityLootModifier(mob)
                .randomChance(0.20)
                .addWeightedLoot(miniWeaponEntries);
        }
    });

    // =================================================================
    // 4. BOSS TỰ NHIÊN (siêu hiếm, chưa tới tầm Wither 1800 HP) -> 3-4 đồng + thưởng cũ
    // =================================================================
    BOSS_MOBS.forEach(mob => {
        event.addEntityLootModifier(mob)
            .removeLoot(['minecraft:copper_ingot'])
            .addWeightedLoot([
                Item.of('minecraft:copper_ingot', 3).withChance(60),
                Item.of('minecraft:copper_ingot', 4).withChance(40)
            ]);

        event.addEntityLootModifier(mob)
            .addLoot(LootEntry.of('minecraft:iron_ingot').limitCount(2, 3))
            .addLoot(LootEntry.of('minecraft:gold_ingot').limitCount(1, 2));

        event.addEntityLootModifier(mob)
            .randomChance(0.50)
            .addLoot('kubejs:compressed_iron_ingot');

        event.addEntityLootModifier(mob)
            .randomChance(0.35)
            .addLoot('minecraft:diamond');

        event.addEntityLootModifier(mob)
            .randomChance(0.15)
            .addLoot('kubejs:ancient_scroll');

        event.addEntityLootModifier(mob)
            .randomChance(0.10)
            .addLoot('minecraft:netherite_scrap');

        if (bossWeaponEntries.length > 0) {
            event.addEntityLootModifier(mob)
                .randomChance(0.20)
                .addWeightedLoot(bossWeaponEntries);
        }
    });

    console.info('[TieredMobLoot] Loaded rewards (miniWeapons=' + miniWeaponEntries.length + ', bossWeapons=' + bossWeaponEntries.length + ').');
});
