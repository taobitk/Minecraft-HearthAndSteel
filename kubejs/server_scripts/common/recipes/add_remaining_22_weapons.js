// server_scripts/common/recipes/add_remaining_22_weapons.js
// -----------------------------------------------------------------
// Hoàn tất 22 vũ khí còn thiếu công thức theo đúng quy tắc pack:
//   - Nhóm Phổ thông / T3 (4 món): tái dùng stage Common Scroll có sẵn
//   - Nhóm T4 (11 món): stage mới trong kubejs:ancient_scroll
//   - Nhóm T5 (7 món): KHÔNG dùng nether_star, 4-6 netherite_ingot,
//     stage mới trong kubejs:mythic_scroll.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    const shapedIf = (outId, pattern, keys, recipeId, stageId) => {
        if (!Item.exists(outId)) return;
        event.remove({ output: outId });
        let r = event.shaped(outId, pattern, keys).id(recipeId);
        if (stageId) r.stage(stageId);
    };

    // =============================================================
    // 1. NHÓM PHỔ THÔNG / T3 (Common Scroll - tái dùng stage sẵn có)
    // =============================================================
    if (Platform.isLoaded('cdmoveset')) {
        shapedIf('cdmoveset:s_iron_dagger', [
            ' I ',
            ' D ',
            ' S '
        ], {
            I: 'minecraft:iron_ingot',
            D: 'epicfight:iron_dagger',
            S: 'minecraft:stick'
        }, 'kubejs:craft_rem_s_iron_dagger', 'stage_craft_epicfight_dagger');

        shapedIf('cdmoveset:s_diamond_dagger', [
            ' G ',
            ' D ',
            ' S '
        ], {
            G: 'minecraft:diamond',
            D: 'epicfight:diamond_dagger',
            S: 'minecraft:stick'
        }, 'kubejs:craft_rem_s_diamond_dagger', 'stage_craft_epicfight_dagger');

        shapedIf('cdmoveset:s_netherite_dagger', [
            ' N ',
            ' D ',
            ' S '
        ], {
            N: 'minecraft:netherite_ingot',
            D: 'cdmoveset:s_diamond_dagger',
            S: 'minecraft:blaze_rod'
        }, 'kubejs:craft_rem_s_netherite_dagger', 'stage_craft_epicfight_dagger');
    }

    if (Platform.isLoaded('epicfightx')) {
        shapedIf('epicfightx:efx_uchigatana', [
            '  I',
            ' U ',
            'S  '
        ], {
            I: 'minecraft:iron_block',
            U: 'epicfight:uchigatana',
            S: 'minecraft:stick'
        }, 'kubejs:craft_rem_efx_uchigatana', 'stage_craft_epicfight_uchigatana');
    }

    // =============================================================
    // 2. NHÓM T4 (Ancient Scroll)
    // =============================================================
    // efn:arc_tachi & efn:scythe removed (unfinished/no model or texture in EFN jar)

    if (Platform.isLoaded('epicfightx')) {
        shapedIf('epicfightx:great_tachi', [
            'CDC',
            'NTN',
            'ND '
        ], {
            D: 'minecraft:diamond_block',
            N: 'minecraft:netherite_ingot',
            T: 'epicfight:diamond_tachi',
            C: 'kubejs:compressed_iron_ingot'
        }, 'kubejs:craft_rem_efx_great_tachi', 'stage_craft_epicfightx_t4_blades');

        shapedIf('epicfightx:yoto', [
            'CDC',
            'NUN',
            'NR '
        ], {
            D: 'minecraft:diamond_block',
            R: 'minecraft:redstone_block',
            N: 'minecraft:netherite_ingot',
            U: 'epicfight:uchigatana',
            C: 'kubejs:compressed_iron_ingot'
        }, 'kubejs:craft_rem_efx_yoto', 'stage_craft_epicfightx_t4_blades');
    }

    if (Platform.isLoaded('epic_mobs')) {
        // epic_mobs:the_gun moved to First-Kill exclusive (epic_mobs:black_hat)

        shapedIf('epic_mobs:emerald_hammer', [
            'EDE',
            'CNC',
            'NBN'
        ], {
            E: 'minecraft:emerald_block',
            D: 'minecraft:diamond_block',
            C: 'kubejs:compressed_iron_ingot',
            N: 'minecraft:netherite_ingot',
            B: 'minecraft:blaze_rod'
        }, 'kubejs:craft_rem_epic_mobs_emerald_hammer', 'stage_craft_epic_mobs_t4_weapons');
    }

    if (Platform.isLoaded('wom')) {
        shapedIf('wom:agony', [
            'CDC',
            'NSN',
            ' N '
        ], {
            D: 'minecraft:diamond_block',
            N: 'minecraft:netherite_ingot',
            S: 'epicfight:diamond_spear',
            C: 'kubejs:compressed_iron_ingot'
        }, 'kubejs:craft_rem_wom_agony', 'stage_craft_wom_t4_blades');

        shapedIf('wom:herrscher', [
            'CDC',
            'NWN',
            'NG '
        ], {
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            N: 'minecraft:netherite_ingot',
            W: 'epicfight:diamond_longsword',
            C: 'kubejs:compressed_iron_ingot'
        }, 'kubejs:craft_rem_wom_herrscher', 'stage_craft_wom_t4_blades');

        shapedIf('wom:moonless', [
            'CDC',
            'NUN',
            'NL '
        ], {
            D: 'minecraft:diamond_block',
            L: 'minecraft:lapis_block',
            N: 'minecraft:netherite_ingot',
            U: 'epicfight:uchigatana',
            C: 'kubejs:compressed_iron_ingot'
        }, 'kubejs:craft_rem_wom_moonless', 'stage_craft_wom_t4_blades');

        shapedIf('wom:ender_blaster', [
            'CDC',
            'NPN',
            'NO '
        ], {
            D: 'minecraft:diamond_block',
            P: 'minecraft:ender_pearl',
            C: 'kubejs:compressed_iron_ingot',
            N: 'minecraft:netherite_ingot',
            O: 'minecraft:obsidian'
        }, 'kubejs:craft_rem_wom_ender_blaster', 'stage_craft_wom_t4_heavy');

        shapedIf('wom:gesetz', [
            ' D ',
            'GSG',
            ' D '
        ], {
            D: 'minecraft:diamond',
            G: 'minecraft:gold_ingot',
            S: 'minecraft:shield'
        }, 'kubejs:craft_rem_wom_gesetz', 'stage_craft_wom_t4_blades');
    }

    // =============================================================
    // 3. NHÓM T5 (Mythic Scroll - KHÔNG nether_star, tăng giá)
    // =============================================================
    // efn:flag_bearer moved to First-Kill exclusive (epicfight_leonidas:leonidas)

    if (Platform.isLoaded('epic_mobs')) {
        shapedIf('epic_mobs:pendragon_sword', [
            'MDM',
            'MLM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            L: 'epicfight:netherite_longsword',
            G: 'minecraft:gold_block'
        }, 'kubejs:craft_t5_rem_pendragon_sword', 'stage_craft_t5_epic_mobs_endgame');

        // epic_mobs:frost_reaver moved to First-Kill exclusive (epic_mobs:frost_knight_reborn)
    }

    if (Platform.isLoaded('wom')) {
        shapedIf('wom:ruine', [
            'MDM',
            'MLM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            L: 'epicfight:netherite_longsword'
        }, 'kubejs:craft_t5_rem_wom_ruine', 'stage_craft_t5_wom_cursed');

        shapedIf('wom:evil_tachi', [
            'MDM',
            'MTM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            T: 'epicfight:netherite_tachi'
        }, 'kubejs:craft_t5_rem_wom_evil_tachi', 'stage_craft_t5_wom_cursed');

        // T5 đỉnh (17-18 DMG): 1 netherite_block + 2 diamond_block + 1 gold_block + 2 compressed_iron
        shapedIf('wom:blackstar', [
            'DBD',
            'CGC',
            ' K '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            C: 'kubejs:compressed_iron_ingot',
            K: 'minecraft:gold_block',
            G: 'epicfight:netherite_greatsword'
        }, 'kubejs:craft_t5_rem_wom_blackstar', 'stage_craft_t5_wom_abyss');

        shapedIf('wom:tormented_mind', [
            'DBD',
            'CGC',
            ' K '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            C: 'kubejs:compressed_iron_ingot',
            K: 'minecraft:gold_block',
            G: 'epicfight:netherite_greatsword'
        }, 'kubejs:craft_t5_rem_wom_tormented_mind', 'stage_craft_t5_wom_abyss');
    }
});
