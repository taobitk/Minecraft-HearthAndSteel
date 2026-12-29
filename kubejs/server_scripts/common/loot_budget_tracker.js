// server_scripts/common/loot_budget_tracker.js
// -----------------------------------------------------------------
// Per-structure Loot Budget Tracker (stored in server.persistentData)
// Guarantees:
//   - Hard caps & minimums per structure for skillbooks, core combat books
//     (sharpness, power, protection, thorns), unlock scrolls, and locator scrolls.
//   - Guaranteed per-chest resource floors (T3 side: 1-2 iron OR gold;
//     T4/T5 ALL chests: 3-5 iron AND 4-5 gold).
//   - Graceful fallback for chests without a position or outside a structure.
// -----------------------------------------------------------------

(() => {

    const EST_CHESTS = {
        "betterdeserttemples:ALL": 39,
        "betterdungeons:skeleton_dungeon": 17,
        "betterdungeons:small_dungeon": 53,
        "betterdungeons:small_nether_dungeon": 13,
        "betterdungeons:zombie_dungeon": 7,
        "betterjungletemples:ALL": 25,
        "betteroceanmonuments:ALL": 1,
        "betterstrongholds:ALL": 110,
        "betterwitchhuts:ALL": 5,
        "ctov:pillager_outpost": 44,
        "ctov:village": 10,
        "dungeons_arise:abandoned_temple": 8,
        "dungeons_arise:aviary": 37,
        "dungeons_arise:bandit_towers": 93,
        "dungeons_arise:bandit_village": 28,
        "dungeons_arise:bathhouse": 91,
        "dungeons_arise:ceryneian_hind": 1,
        "dungeons_arise:fishing_hut": 3,
        "dungeons_arise:foundry": 13,
        "dungeons_arise:giant_mushroom": 3,
        "dungeons_arise:greenwood_pub": 60,
        "dungeons_arise:greenwood_towers": 7,
        "dungeons_arise:heavenly_challenger": 12,
        "dungeons_arise:heavenly_conqueror": 16,
        "dungeons_arise:heavenly_rider": 9,
        "dungeons_arise:illager_campsite": 9,
        "dungeons_arise:illager_corsair": 15,
        "dungeons_arise:illager_fort": 46,
        "dungeons_arise:illager_galley": 11,
        "dungeons_arise:illager_hall": 10,
        "dungeons_arise:illager_windmill": 14,
        "dungeons_arise:infested_temple": 27,
        "dungeons_arise:jungle_tree_house": 9,
        "dungeons_arise:keep_kayra": 93,
        "dungeons_arise:lighthouse": 1,
        "dungeons_arise:mechanical_nest": 90,
        "dungeons_arise:merchant_campsite": 9,
        "dungeons_arise:mining_system": 12,
        "dungeons_arise:monastery": 6,
        "dungeons_arise:mushroom_house": 20,
        "dungeons_arise:mushroom_mines": 44,
        "dungeons_arise:mushroom_village": 10,
        "dungeons_arise:mushroom_village_old": 17,
        "dungeons_arise:plague_asylum": 26,
        "dungeons_arise:scorched_mines": 23,
        "dungeons_arise:shiraz_palace": 122,
        "dungeons_arise:small_blimp": 5,
        "dungeons_arise:small_prairie_house": 4,
        "dungeons_arise:thornborn_towers": 25,
        "dungeons_arise:typhon": 2,
        "dungeons_arise:undead_pirate_ship": 28,
        "dungeons_arise_seven_seas:corsair_corvette": 22,
        "dungeons_arise_seven_seas:pirate_junk": 77,
        "dungeons_arise_seven_seas:small_yacht": 14,
        "dungeons_arise_seven_seas:unicorn_galleon": 52,
        "dungeons_arise_seven_seas:victory_frigate": 121,
        "illagerinvasion:illager_fort": 4,
        "illagerinvasion:illusioner_tower": 9,
        "illagerinvasion:labyrinth": 8,
        "illagerinvasion:sorcerer_hut": 1,
        "minecraft:woodland_mansion": 4,
        "takesapillage:bastille": 59,
        "takesapillage:pillager_camp": 11
};

    const TIER_MEDIAN_CHESTS = { 1: 5, 2: 9, 3: 24, 4: 40, 5: 60 };

    const CORE_ENCHANTS = [
        'minecraft:sharpness',
        'minecraft:power',
        'minecraft:protection',
        'minecraft:thorns'
    ];
    const EXTRA_ENCHANT_T1_2 = ['minecraft:unbreaking', 'minecraft:efficiency'];
    const EXTRA_ENCHANT_T3 = ['minecraft:smite', 'minecraft:bane_of_arthropods', 'minecraft:fire_aspect'];
    const EXTRA_ENCHANT_T4_5 = [
        'minecraft:smite', 'minecraft:bane_of_arthropods', 'minecraft:fire_aspect',
        'minecraft:fire_protection', 'minecraft:blast_protection',
        'minecraft:projectile_protection', 'minecraft:feather_falling',
        'minecraft:infinity'
    ];

    const SKILL_POOLS = {
        1: ["epicfight:roll", "epicfight:step", "epicfight:guard", "efn:efn_step", "cdmoveset:bstep", "cdmoveset:wolf_dodge", "wom:dodge_master", "wom:precise_roll", "wom:punishment_kick", "wom:bull_charge", "wom:time_travel", "epicfight_dd:cortisol"],
        2: ["epicfight:impact_guard", "epicfight:parrying", "epicfight:adaptive_skin", "epicfight:death_harvest", "wom:buster_parade", "wom:perfect_bulwark", "wom:arrow_tenacity", "wom:back_and_forth", "wom:shooting_style", "epicfight_dd:honor_guard", "epicfight_dd:reciprocal", "combat_evolution:shield_counter"],
        3: ["epicfight:catharsis", "wom:adrenaline", "wom:pain_anticipation", "wom:avatar_of_might", "epicfight:berserker", "epicfight:bonebreaker", "epicfight:emergency_escape", "epicfight:endurance", "epicfightx:combat_mastery_i", "epicfightx:combat_mastery_ii", "efn:efn_dodge", "efn:efn_parry", "efn:parry_master", "efn:precise_parry", "efn:mortal_blade", "cdmoveset:bloodwolf", "cdmoveset:fatalfalsh", "wom:counter_attack", "wom:shulker_cloak", "wom:soul_protection", "wom:vengeful_parry", "wom:aqua_maneuvre", "wom:natural_sprinter", "wom:spider_techniques", "epicfight:technician", "epicfight_dd:air_dash", "epicfight_dd:heated_steps", "epicfight_dd:divine_punishment", "epicfight_awaken:focused_strike", "epicfight_awaken:rhythmic_endurance"],
        4: ["epicfight:forbidden_strength", "epicfight:vengeance", "epicfight:hypervitality", "efn:stomp", "efn:execution", "wom:lunatic_vivacity", "wom:all_eyes_on_me", "wom:all_eyes_on_you", "wom:voodoo_magic", "wom:latent_retribution", "wom:manipulator", "epicfight:swordmaster", "wom:ender_obscuris", "wom:ender_step", "wom:shadow_step", "wom:proximity_exploiter", "epicfight_dd:final_strength", "epicfight_dd:outlasting", "epicfight_dd:rapid_retreat", "epicfight_dd:unstoppable", "epicfight_awaken:revitalize", "epicfight_awaken:indestructible"],
        5: ["epicfight:phantom_ascent", "epicfight:meteor_slam", "wom:dancing_blade", "wom:heart_shield", "wom:inner_growth", "wom:critical_knowledge", "wom:lethal_focus", "wom:mindset", "wom:dopamine", "wom:meditation", "epicfight:adrenaline_fiend", "wom:vampirize", "parry_true_damage:true_riposte", "epicfight_awaken:unyielding_will", "epicfight_awaken:vulnerability_strike", "epicfight_awaken:thunder_punishment"]
    };

    // T4 drops T3-tier (mid-game diamond/iron) weapons; T5 and T3 drop NO weapons.
    const WEAPON_POOL_T4_AS_T3 = [
        "epicfight:diamond_longsword",
        "epicfight:diamond_tachi",
        "epicfight:diamond_spear",
        "epicfight:diamond_greatsword",
        "epicfight:diamond_dagger",
        "epicfight_dd:diamond_halberd",
        "epicfight_dd:diamond_battlestaff",
        "epicfight_dd:diamond_florett",
        "epicfight_dd:diamond_messer",
        "epicfight_dd:diamond_light_greatsword"
    ];

    // Per-structure budgets (hard min & hard max) for progression items
    const BUDGETS = {
        1: { skillMin: 2, skillMax: 3, coreMin: 0, coreMax: 0, scrollId: 'kubejs:common_scroll',  scrollMin: 2, scrollMax: 3, scrollLucky: 0.50, locMin: 0, locMax: 0, bossLocId: null, bossLocMin: 0, bossLocMax: 0, essMin: 0, essMax: 0, wepMin: 0, wepMax: 0, mythicMin: 0, mythicMax: 0, mythicLucky: 0.00 },
        2: { skillMin: 2, skillMax: 3, coreMin: 0, coreMax: 0, scrollId: 'kubejs:common_scroll',  scrollMin: 2, scrollMax: 3, scrollLucky: 0.50, locMin: 0, locMax: 0, bossLocId: null, bossLocMin: 0, bossLocMax: 0, essMin: 0, essMax: 0, wepMin: 0, wepMax: 0, mythicMin: 0, mythicMax: 0, mythicLucky: 0.00 },
        3: { skillMin: 1, skillMax: 2, coreMin: 2, coreMax: 3, scrollId: 'kubejs:ancient_scroll', scrollMin: 2, scrollMax: 4, scrollLucky: 0.50, locMin: 1, locMax: 1, bossLocId: null, bossLocMin: 0, bossLocMax: 0, essMin: 1, essMax: 1, wepMin: 0, wepMax: 0, mythicMin: 0, mythicMax: 0, mythicLucky: 0.00 },
        4: { skillMin: 1, skillMax: 1, coreMin: 4, coreMax: 5, scrollId: 'kubejs:ancient_scroll', scrollMin: 3, scrollMax: 5, scrollLucky: 0.50, locMin: 0, locMax: 0, bossLocId: 'kubejs:epic_boss_locator_scroll', bossLocMin: 1, bossLocMax: 1, essMin: 1, essMax: 1, wepMin: 1, wepMax: 1, mythicMin: 0, mythicMax: 1, mythicLucky: 0.35 },
        5: { skillMin: 1, skillMax: 1, coreMin: 6, coreMax: 7, scrollId: 'kubejs:ancient_scroll', scrollMin: 4, scrollMax: 6, scrollLucky: 0.50, locMin: 0, locMax: 0, bossLocId: 'kubejs:legend_boss_locator_scroll', bossLocMin: 1, bossLocMax: 1, essMin: 1, essMax: 1, wepMin: 0, wepMax: 0, mythicMin: 1, mythicMax: 2, mythicLucky: 0.40 }
    };

    // Per-structure diminishing-returns resource budgets: [base, refChests, minMult, maxMult]
    const RES_BUDGETS = {
        2: { iron: [15, 10, 0.80, 1.80], gold: [3,  10, 0.80, 1.80], cIron: null,                     cGold: null },
        3: { iron: [30, 25, 0.75, 1.85], gold: [24, 25, 0.75, 1.85], cIron: [1, 25, 0.50, 2.00],      cGold: null },
        4: { iron: [55, 35, 0.70, 1.65], gold: [50, 35, 0.70, 1.65], cIron: [3, 35, 0.50, 1.80],      cGold: [2, 35, 0.50, 1.80] },
        5: { iron: [75, 45, 0.80, 1.55], gold: [85, 45, 0.80, 1.55], cIron: [4, 45, 0.70, 1.75],      cGold: [6, 45, 0.70, 1.55] }
    };

    const scaledBudget = (cfg, chests) => {
        if (!cfg) return 0;
        let mult = Math.sqrt(Math.max(1, chests) / cfg[1]);
        mult = Math.max(cfg[2], Math.min(cfg[3], mult));
        return Math.max(1, Math.round(cfg[0] * mult));
    };

    const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const addLoot = (loot, id, count, chance) => {
        if (count > 0 && (chance === undefined || chance >= 1.0 || Math.random() < chance)) {
            loot.add(Item.of(id, count));
        }
    };

    const getStructPrefix = (tableId, tier) => {
        if (!tableId) return 'unknown:structure';
        let parts = String(tableId).split(':');
        if (parts.length < 2) return String(tableId);
        let ns = parts[0];
        let path = parts[1].replace(/^chests\//, '');
        let name = path.split('/')[0];

        // Collapse room-based mods into 1 shared budget per structure
        if (ns === 'betterstrongholds') return 'betterstrongholds:ALL';
        if (ns === 'betterfortresses') return 'betterfortresses:ALL';
        if (ns === 'betterjungletemples') return 'betterjungletemples:ALL';
        if (ns === 'betterdeserttemples') return 'betterdeserttemples:t' + tier;
        if (ns === 'illagerinvasion') {
            if (name.indexOf('illager_fort') === 0) return 'illagerinvasion:illager_fort';
            if (name.indexOf('illusioner_tower') === 0) return 'illagerinvasion:illusioner_tower';
            if (name.indexOf('labyrinth') === 0) return 'illagerinvasion:labyrinth';
        }
        if (ns === 'minecraft') {
            if (name.indexOf('bastion') === 0) return 'minecraft:bastion';
            if (name.indexOf('stronghold') === 0) return 'minecraft:stronghold';
            if (name.indexOf('ancient_city') === 0) return 'minecraft:ancient_city';
            if (name.indexOf('end_city') === 0) return 'minecraft:end_city';
            if (name.indexOf('shipwreck') === 0) return 'minecraft:shipwreck';
            if (name.indexOf('underwater_ruin') === 0) return 'minecraft:underwater_ruin';
            if (name.indexOf('jungle_temple') === 0) return 'minecraft:jungle_temple';
        }
        return ns + ':' + name;
    };

    const getEstChests = (prefix, tier) => {
        if (EST_CHESTS[prefix] !== undefined) return EST_CHESTS[prefix];
        let nsAll = prefix.split(':')[0] + ':ALL';
        if (EST_CHESTS[nsAll] !== undefined) return EST_CHESTS[nsAll];
        return TIER_MEDIAN_CHESTS[tier] || 20;
    };

    const rollCountForBudget = (cur, minQ, maxQ, opened, estChests, isTreasure, luckyChance) => {
        if (maxQ <= 0 || cur >= maxQ) return 0;
        let remaining = Math.max(1, estChests - opened + 1);
        let need = Math.max(0, minQ - cur);
        let given = 0;

        // Hard catch-up so total reaches minQ even on tiny structures or final chests
        if (need >= remaining) {
            given = Math.min(maxQ - cur, need - (remaining - 1));
            if (given < 1) given = 1;
            return given;
        }

        if (need > 0) {
            let p = need / remaining;
            if (isTreasure) {
                p = Math.min(0.95, p * 3.0);
            } else {
                p = Math.min(0.45, p * 0.70);
            }
            if (Math.random() < p) given = 1;
        } else if (luckyChance > 0 && cur < maxQ) {
            let lp = isTreasure ? luckyChance : (luckyChance * 0.25);
            if (Math.random() < lp) given = 1;
        }
        return Math.min(given, maxQ - cur);
    };

    const getOrCreateState = (server, key) => {
        let pd = server.persistentData;
        if (!pd.contains('lootBudgets')) {
            pd.put('lootBudgets', {});
        }
        let all = pd.getCompound('lootBudgets');
        if (!all.contains(key)) {
            all.put(key, {
                opened: 0, skillbooks: 0, coreBooks: 0, scrolls: 0, mythicScrolls: 0, locators: 0,
                essences: 0, weapons: 0,
                ironGiven: 0, goldGiven: 0, cIronGiven: 0, cGoldGiven: 0
            });
        }
        return all.getCompound(key);
    };

    const paceMetalIngots = (left, remaining, isTreasure, estChests, maxPerChest) => {
        if (left <= 0) return 0;
        if (remaining <= 1) return Math.min(left, maxPerChest);
        if (isTreasure) {
            let target = Math.max(2, Math.round(left / Math.max(1, remaining * 0.30)));
            return Math.min(left, Math.min(maxPerChest, target));
        }
        // Side chest: smaller structures drop 1-2 ingots; mega structures drip ingots
        if (estChests <= 30) {
            let avg = left / remaining;
            let amt = avg >= 1.3 ? rnd(1, 2) : (Math.random() < Math.min(0.95, Math.max(0.35, avg)) ? 1 : 0);
            return Math.min(left, amt);
        } else {
            let p = Math.min(0.65, Math.max(0.20, left / remaining));
            return (Math.random() < p) ? Math.min(left, 1) : 0;
        }
    };

    const addSideSupplies = (loot, tier) => {
        addLoot(loot, 'minecraft:coal', rnd(2, 4), 0.65);
        addLoot(loot, 'minecraft:torch', rnd(2, 5), 0.60);
        addLoot(loot, 'minecraft:bread', rnd(1, 2), 0.55);
        if (tier >= 3) {
            addLoot(loot, 'minecraft:arrow', rnd(3, 6), 0.45);
            addLoot(loot, 'minecraft:apple', 1, 0.35);
            addLoot(loot, 'minecraft:redstone', rnd(1, 3), 0.35);
            addLoot(loot, 'minecraft:lapis_lazuli', rnd(1, 3), 0.35);
        } else {
            addLoot(loot, 'minecraft:redstone', rnd(1, 2), 0.25);
            addLoot(loot, 'minecraft:lapis_lazuli', rnd(1, 2), 0.25);
        }
    };

    const applyStaticExtras = (loot, tier, isTreasure) => {
        if (tier === 1) {
            addLoot(loot, 'minecraft:bread', rnd(3, 6));
            addLoot(loot, 'minecraft:carrot', rnd(4, 8));
            addLoot(loot, 'minecraft:coal', rnd(3, 6));
            addLoot(loot, 'minecraft:wheat_seeds', rnd(4, 8), 0.80);
            addLoot(loot, 'minecraft:apple', rnd(2, 4), 0.70);
            addLoot(loot, 'minecraft:potato', rnd(3, 6), 0.70);
            addLoot(loot, 'minecraft:beetroot_seeds', rnd(2, 4), 0.50);
            addLoot(loot, 'minecraft:pumpkin_seeds', rnd(1, 2), 0.30);
            addLoot(loot, 'minecraft:melon_seeds', rnd(1, 2), 0.30);
            addLoot(loot, 'minecraft:lead', rnd(1, 2), 0.20);
            addLoot(loot, 'minecraft:saddle', 1, 0.10);
            addLoot(loot, 'minecraft:redstone', rnd(2, 4), 0.15);
            addLoot(loot, 'minecraft:lapis_lazuli', rnd(2, 4), 0.15);
            addLoot(loot, 'minecraft:iron_nugget', rnd(1, 2), 0.15);
            addLoot(loot, 'minecraft:gold_nugget', 1, 0.05);
            if (Math.random() < 0.30) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T1_2), 1));
            return;
        }
        if (tier === 2) {
            if (!isTreasure) {
                addSideSupplies(loot, 2);
                if (Math.random() < 0.05) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T1_2), 1));
            } else {
                addLoot(loot, 'minecraft:coal', rnd(3, 6));
                addLoot(loot, 'minecraft:torch', rnd(4, 8));
                addLoot(loot, 'minecraft:redstone', rnd(2, 4), 0.50);
                addLoot(loot, 'minecraft:lapis_lazuli', rnd(2, 4), 0.50);
                addLoot(loot, 'minecraft:bread', rnd(1, 3), 0.50);
                addLoot(loot, 'minecraft:saddle', 1, 0.08);
                addLoot(loot, 'minecraft:lead', 1, 0.08);
                if (Math.random() < 0.25) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T1_2), 1));
            }
            return;
        }
        if (tier === 3) {
            if (!isTreasure) {
                addSideSupplies(loot, 3);
                addLoot(loot, 'minecraft:ender_pearl', 1, 0.04);
                if (Math.random() < 0.10) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T3), 1));
            } else {
                addLoot(loot, 'minecraft:coal', rnd(4, 6));
                addLoot(loot, 'minecraft:redstone', rnd(2, 5), 0.55);
                addLoot(loot, 'minecraft:lapis_lazuli', rnd(2, 5), 0.55);
                addLoot(loot, 'minecraft:ender_pearl', 1, 0.22);
                addLoot(loot, 'minecraft:golden_apple', 1, 0.18);
                addLoot(loot, 'constructionwand:iron_wand', 1, 0.04);
                if (Math.random() < 0.30) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T3), 1));
            }
            return;
        }
        if (tier === 4) {
            if (!isTreasure) {
                addSideSupplies(loot, 4);
                addLoot(loot, 'minecraft:ender_pearl', 1, 0.10);
                addLoot(loot, 'minecraft:golden_apple', 1, 0.08);
                if (Math.random() < 0.12) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T4_5), 1));
            } else {
                addLoot(loot, 'minecraft:redstone_block', 1, 0.40);
                addLoot(loot, 'minecraft:lapis_block', 1, 0.40);
                addLoot(loot, 'minecraft:ender_pearl', rnd(1, 2), 0.60);
                addLoot(loot, 'minecraft:golden_apple', 1, 0.50);
                addLoot(loot, 'minecraft:netherite_upgrade_smithing_template', 1, 0.08);
                addLoot(loot, 'constructionwand:diamond_wand', 1, 0.03);
                addLoot(loot, 'minecraft:enchanted_golden_apple', 1, 0.02);
                if (Math.random() < 0.35) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T4_5), 1));
            }
            return;
        }
        // Tier 5
        if (!isTreasure) {
            addSideSupplies(loot, 5);
            addLoot(loot, 'minecraft:ender_pearl', 1, 0.25);
            addLoot(loot, 'minecraft:golden_apple', 1, 0.18);
            addLoot(loot, 'minecraft:netherite_upgrade_smithing_template', 1, 0.02);
            if (Math.random() < 0.15) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T4_5), 1));
        } else {
            addLoot(loot, 'minecraft:coal_block', 1, 0.45);
            addLoot(loot, 'minecraft:redstone_block', 1, 0.45);
            addLoot(loot, 'minecraft:lapis_block', 1, 0.45);
            addLoot(loot, 'minecraft:ender_pearl', rnd(1, 3));
            addLoot(loot, 'minecraft:golden_apple', 1);
            addLoot(loot, 'minecraft:netherite_upgrade_smithing_template', 1, 0.20);
            addLoot(loot, 'minecraft:enchanted_golden_apple', 1, 0.12);
            if (Math.random() < 0.50) loot.add(Item.of('minecraft:enchanted_book').enchant(pick(EXTRA_ENCHANT_T4_5), 1));
        }
    };

    /**
     * Apply sqrt diminishing-returns resource budgets + hard-capped progression budgets.
     * Also callable directly in tests with a synthetic structKey override.
     */
    global.applyBudgetLootToList = (server, loot, tier, isTreasure, tableId, posX, posZ, overrideKey, overrideEstChests, dimId) => {
        applyStaticExtras(loot, tier, isTreasure);

        let prefix = getStructPrefix(tableId, tier);
        let estChests = (overrideEstChests !== undefined && overrideEstChests > 0)
            ? overrideEstChests
            : getEstChests(prefix, tier);
        let dim = dimId ? String(dimId) : 'minecraft:overworld';
        let key = overrideKey
            ? String(overrideKey)
            : (dim + '|' + prefix + '@' + Math.floor((posX || 0) / 128) + ',' + Math.floor((posZ || 0) / 128));

        let b = BUDGETS[tier];
        if (!b) return;

        let st = getOrCreateState(server, key);
        let opened = st.getInt('opened') + 1;
        let remaining = Math.max(1, estChests - opened + 1);
        // Isolate per-tier counters so structures containing both T4 & T5 chests never steal each other's quotas
        let skillKey = 'skillbooks_t' + tier;
        let bossLocKey = 'bossLocators_t' + tier;
        let essKey = 'essences_t' + tier;
        let skillCur = st.getInt(skillKey);
        let coreCur = st.getInt('coreBooks');
        let scrollCur = st.getInt('scrolls');
        let mythicCur = st.getInt('mythicScrolls');
        let locCur = st.getInt('locators');
        let bossLocCur = st.getInt(bossLocKey);
        let essCur = st.getInt(essKey);
        let wepCur = st.getInt('weapons');
        let ironCur = st.getInt('ironGiven');
        let goldCur = st.getInt('goldGiven');
        let cIronCur = st.getInt('cIronGiven');
        let cGoldCur = st.getInt('cGoldGiven');

        // Diminishing-returns metal budgets (T2-T5)
        let rb = RES_BUDGETS[tier];
        if (rb) {
            let ironMax = scaledBudget(rb.iron, estChests);
            let goldMax = scaledBudget(rb.gold, estChests);
            let maxPerChest = (tier >= 4) ? 10 : 6;
            let nIron = paceMetalIngots(ironMax - ironCur, remaining, isTreasure, estChests, maxPerChest);
            let nGold = paceMetalIngots(goldMax - goldCur, remaining, isTreasure, estChests, maxPerChest);
            if (nIron > 0) { loot.add(Item.of('minecraft:iron_ingot', nIron)); ironCur += nIron; }
            else if (!isTreasure && estChests > 30) { addLoot(loot, 'minecraft:iron_nugget', rnd(2, 5), 0.55); }
            if (nGold > 0) { loot.add(Item.of('minecraft:gold_ingot', nGold)); goldCur += nGold; }
            else if (!isTreasure && tier >= 3 && estChests > 30) { addLoot(loot, 'minecraft:gold_nugget', rnd(2, 4), 0.45); }

            let cIronMax = scaledBudget(rb.cIron, estChests);
            let cGoldMax = scaledBudget(rb.cGold, estChests);
            let nCIron = rollCountForBudget(cIronCur, cIronMax, cIronMax, opened, estChests, isTreasure, 0.0);
            let nCGold = rollCountForBudget(cGoldCur, cGoldMax, cGoldMax, opened, estChests, isTreasure, 0.0);
            if (nCIron > 0) { loot.add(Item.of('kubejs:compressed_iron_ingot', nCIron)); cIronCur += nCIron; }
            if (nCGold > 0) { loot.add(Item.of('kubejs:compressed_gold_ingot', nCGold)); cGoldCur += nCGold; }
        }

        // Skillbook roll (T1-T2: 2-3, T3: 1-2, T4-T5: exact 1)
        let skillLucky = (tier <= 3) ? 0.18 : 0.0;
        let nSkill = rollCountForBudget(skillCur, b.skillMin, b.skillMax, opened, estChests, isTreasure, skillLucky);
        for (let i = 0; i < nSkill; i++) {
            loot.add(Item.of('epicfight:skillbook', '{skill:"' + pick(SKILL_POOLS[tier]) + '"}'));
        }
        skillCur += nSkill;

        // Core combat enchanted books (sharpness, power, protection, thorns)
        let nCore = rollCountForBudget(coreCur, b.coreMin, b.coreMax, opened, estChests, isTreasure, 0.08);
        for (let i = 0; i < nCore; i++) {
            loot.add(Item.of('minecraft:enchanted_book').enchant(pick(CORE_ENCHANTS), 1));
        }
        coreCur += nCore;

        // Unlock scroll (common_scroll for T1/T2, ancient_scroll for T3-T5)
        let nScroll = rollCountForBudget(scrollCur, b.scrollMin, b.scrollMax, opened, estChests, isTreasure, b.scrollLucky);
        for (let i = 0; i < nScroll; i++) {
            loot.add(Item.of(b.scrollId, 1));
        }
        scrollCur += nScroll;

        // Mythic scroll (T5: guaranteed 1 + lucky chance for 2nd; T4: 35% chance for 1)
        let nMythic = 0;
        if (b.mythicMax > 0 && mythicCur < b.mythicMax) {
            if (b.mythicMin > 0) {
                nMythic = rollCountForBudget(mythicCur, b.mythicMin, b.mythicMax, opened, estChests, isTreasure, b.mythicLucky);
            } else if (b.mythicLucky > 0 && (isTreasure || remaining <= 1)) {
                if (Math.random() < b.mythicLucky) nMythic = 1;
            }
        }
        for (let i = 0; i < nMythic; i++) {
            loot.add(Item.of('kubejs:mythic_scroll', 1));
        }
        mythicCur += nMythic;

        // Locator scroll (T3 only, exact 1 per structure)
        let nLoc = rollCountForBudget(locCur, b.locMin, b.locMax, opened, estChests, isTreasure, 0.0);
        for (let i = 0; i < nLoc; i++) {
            loot.add(Item.of('kubejs:tier45_locator_scroll', 1));
        }
        locCur += nLoc;

        // Boss locator scrolls (T4: 1 epic_boss_locator_scroll, T5: 1 legend_boss_locator_scroll)
        let nBossLoc = 0;
        if (b.bossLocId && b.bossLocMax > 0) {
            nBossLoc = rollCountForBudget(bossLocCur, b.bossLocMin, b.bossLocMax, opened, estChests, isTreasure, 0.0);
            for (let i = 0; i < nBossLoc; i++) {
                loot.add(Item.of(b.bossLocId, 1));
            }
        }
        bossLocCur += nBossLoc;

        // Guaranteed 1 Stat Essence hidden in a random chest (T3, T4, T5)
        if (b.essMax > 0 && essCur < b.essMax) {
            let pEss = (remaining <= 1) ? 1.0 : Math.min(0.95, (1.0 / remaining) * (isTreasure ? 1.5 : 1.0));
            if (Math.random() < pEss) {
                let essItem = global.createStatEssence
                    ? global.createStatEssence(tier)
                    : Item.of('kubejs:stat_essence', 1);
                loot.add(essItem);
                essCur += 1;
            }
        }

        // Guaranteed 1 T3-tier Weapon hidden in a random chest (T4 only; T3 and T5 drop NO weapons)
        if (tier === 4 && b.wepMax > 0 && wepCur < b.wepMax) {
            let pWep = (remaining <= 1) ? 1.0 : Math.min(0.95, (1.0 / remaining) * (isTreasure ? 1.5 : 1.0));
            if (Math.random() < pWep) {
                loot.add(Item.of(pick(WEAPON_POOL_T4_AS_T3), 1));
                wepCur += 1;
            }
        }

        st.putInt('opened', opened);
        st.putInt(skillKey, skillCur);
        st.putInt('coreBooks', coreCur);
        st.putInt('scrolls', scrollCur);
        st.putInt('mythicScrolls', mythicCur);
        st.putInt('locators', locCur);
        st.putInt(bossLocKey, bossLocCur);
        st.putInt(essKey, essCur);
        st.putInt('weapons', wepCur);
        st.putInt('ironGiven', ironCur);
        st.putInt('goldGiven', goldCur);
        st.putInt('cIronGiven', cIronCur);
        st.putInt('cGoldGiven', cGoldCur);
    };

    global.applyStructureBudgetLoot = (ctx, tier, isTreasure) => {
        let loot = ctx.getLoot();
        loot.clear();
        try {
            let server = ctx.getServer();
            let bp = ctx.getBlockPos();
            if (!server || !bp) {
                applyStaticExtras(loot, tier, isTreasure);
                return;
            }
            let tableIdObj = ctx.getLootTableId();
            let tableId = tableIdObj ? String(tableIdObj) : '';
            let lvl = (typeof ctx.getLevel === 'function') ? ctx.getLevel() : null;
            let dimId = lvl ? String(lvl.dimension) : 'minecraft:overworld';
            let px = Number(bp.getX());
            let pz = Number(bp.getZ());
            global.applyBudgetLootToList(server, loot, tier, isTreasure, tableId, px, pz, null, 0, dimId);
        } catch (err) {
            console.error('[LootBudgetTracker] Error applying budget loot (falling back to static extras): ' + err);
            if (loot.isEmpty()) applyStaticExtras(loot, tier, isTreasure);
        }
    };

    console.info('[LootBudgetTracker] Loaded sqrt diminishing-returns + per-structure budget tracker (' + Object.keys(EST_CHESTS).length + ' estimates).');

})();
