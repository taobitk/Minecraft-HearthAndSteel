// server_scripts/refm/recipes/add_refm_rapiers.js
// -----------------------------------------------------------------
// Cân bằng & gắn Stage cho toàn bộ 9 rapier của refm
// (dùng lại stage_craft_simplyswords_rapier, +0 slot Gacha mới).
// Lưu ý: Recipe Stages chỉ hỗ trợ Crafting Table -> dùng shaped/shapeless.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('refm')) return;

    const rapiers = [
        'refm:iron_rapier',
        'refm:gold_rapier',
        'refm:diamond_rapier',
        'refm:netherite_rapier',
        'refm:enderite_rapier',
        'refm:oceanite_rapier',
        'refm:witherite_rapier',
        'refm:amethyst_rapier',
        'refm:misery'
    ];
    rapiers.forEach(out => event.remove({ output: out }));

    // Rank 6-7 (nguyên liệu chuẩn compressed_iron_ingot)
    event.shaped('refm:iron_rapier', ['  I', ' I ', 'C  '], {
        I: 'minecraft:iron_ingot',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_refm_iron_rapier').stage('stage_craft_simplyswords_rapier');

    event.shaped('refm:gold_rapier', ['  G', ' G ', 'C  '], {
        G: 'minecraft:gold_ingot',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_refm_gold_rapier').stage('stage_craft_simplyswords_rapier');

    if (Item.exists('refm:amethyst_rapier')) {
        event.shaped('refm:amethyst_rapier', ['  A', ' A ', 'C  '], {
            A: 'minecraft:amethyst_shard',
            C: 'kubejs:compressed_iron_ingot'
        }).id('kubejs:craft_refm_amethyst_rapier').stage('stage_craft_simplyswords_rapier');
    }

    event.shaped('refm:diamond_rapier', ['  D', ' D ', 'C  '], {
        D: 'minecraft:diamond',
        C: 'kubejs:compressed_iron_ingot'
    }).id('kubejs:craft_refm_diamond_rapier').stage('stage_craft_simplyswords_rapier');

    // Rank 8 (Netherite)
    event.shapeless('refm:netherite_rapier', [
        'refm:diamond_rapier',
        'minecraft:netherite_ingot'
    ]).id('kubejs:craft_refm_netherite_rapier').stage('stage_craft_simplyswords_rapier');

    // Rank 9 / T5 Chuẩn (thuộc Cổ Thư Thần Binh - mythic_scroll)
    event.shaped('refm:enderite_rapier', [' E ', ' R ', ' U '], {
        E: 'minecraft:ender_eye',
        R: 'refm:netherite_rapier',
        U: 'refm:end_upgrade'
    }).id('kubejs:craft_refm_enderite_rapier').stage('stage_craft_t5_refm_upgrades');

    event.shaped('refm:oceanite_rapier', [' H ', ' R ', ' U '], {
        H: 'minecraft:heart_of_the_sea',
        R: 'refm:netherite_rapier',
        U: 'refm:ocean_upgrade'
    }).id('kubejs:craft_refm_oceanite_rapier').stage('stage_craft_t5_refm_upgrades');

    event.shaped('refm:witherite_rapier', [' W ', ' R ', ' U '], {
        W: 'minecraft:wither_skeleton_skull',
        R: 'refm:netherite_rapier',
        U: 'refm:wither_upgrade'
    }).id('kubejs:craft_refm_witherite_rapier').stage('stage_craft_t5_refm_upgrades');

    // Rank 10 / T5 (Misery)
    if (Item.exists('refm:misery')) {
        event.shaped('refm:misery', ['ENE', 'MRM', '   '], {
            E: 'minecraft:echo_shard',
            N: 'minecraft:nether_star',
            M: 'minecraft:netherite_ingot',
            R: 'refm:netherite_rapier'
        }).id('kubejs:craft_refm_misery').stage('stage_craft_simplyswords_rapier');
    }
});
