// server_scripts/common/recipes/add_t5_mythic_recipes.js
// -----------------------------------------------------------------
// Nhóm 2 - T5 Chuẩn (KHÔNG dùng nether_star, tăng netherite_ingot 4-6 cái)
// Toàn bộ gắn stage_craft_t5_* thuộc Cổ Thư Thần Binh (kubejs:mythic_scroll).
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (Platform.isLoaded('efn')) {
        event.remove({ output: 'efn:crescent_moon' });
        event.shaped('efn:crescent_moon', [
            'MDM',
            'MSM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            S: 'epicfight:netherite_spear'
        }).id('kubejs:craft_t5_efn_crescent_moon').stage('stage_craft_t5_crescent_moon');

        event.remove({ output: 'efn:meen_spear' });
        event.shaped('efn:meen_spear', [
            'MGM',
            'MSM',
            'MDM'
        ], {
            M: 'minecraft:netherite_ingot',
            G: 'minecraft:gold_block',
            D: 'minecraft:diamond_block',
            S: 'epicfight:netherite_spear'
        }).id('kubejs:craft_t5_efn_meen_spear').stage('stage_craft_t5_meen_spear');

        event.remove({ output: 'efn:broadblade' });
        event.shaped('efn:broadblade', [
            'MDM',
            'MLM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            L: 'epicfight:netherite_longsword'
        }).id('kubejs:craft_t5_efn_broadblade').stage('stage_craft_t5_broadblade');

        // efn:exsiliumgladius moved to First-Kill exclusive (epic_mobs:tech_knight)
    }

    if (Platform.isLoaded('wom')) {
        event.remove({ output: 'wom:solar' });
        // T5 đỉnh (18 DMG, SPD 1.60, MS 11): 1 netherite_block + 2 diamond_block + 1 gold_block + 2 compressed_iron
        event.shaped('wom:solar', [
            'DBD',
            'CLC',
            ' G '
        ], {
            B: 'minecraft:netherite_block',
            D: 'minecraft:diamond_block',
            C: 'kubejs:compressed_iron_ingot',
            G: 'minecraft:gold_block',
            L: 'epicfight:netherite_longsword'
        }).id('kubejs:craft_t5_wom_solar').stage('stage_craft_t5_solar');

        event.remove({ output: 'wom:napoleon' });
        event.shaped('wom:napoleon', [
            'MDM',
            'MEM',
            'MGM'
        ], {
            M: 'minecraft:netherite_ingot',
            D: 'minecraft:diamond_block',
            G: 'minecraft:gold_block',
            E: 'minecraft:iron_block'
        }).id('kubejs:craft_t5_wom_napoleon').stage('stage_craft_t5_napoleon');
    }
});
