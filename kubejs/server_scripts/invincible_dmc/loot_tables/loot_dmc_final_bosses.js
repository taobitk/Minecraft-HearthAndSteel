// server_scripts/invincible_dmc/loot_tables/loot_dmc_final_bosses.js
// -----------------------------------------------------------------
// 5 kiếm Siêu Endgame T5+ của DevilMineCraft (AN=200%, MS=10):
// - Xoá sạch khỏi mọi nguồn loot (quái & rương), chỉ lấy qua công thức
//   trong invincible_dmc/recipes/add_dmc_weapons.js.
// -----------------------------------------------------------------

LootJS.modifiers(event => {
    if (!Platform.isLoaded('invincible_dmc')) return;

    const DMC_WEAPONS = [
        'invincible_dmc:devil_sword_vergil',
        'invincible_dmc:yamato_dmc4',
        'invincible_dmc:yamato_dmc5',
        'invincible_dmc:yamato_dmc5_bd',
        'invincible_dmc:yamato_dmc5_mini'
    ];

    event.addLootTableModifier(/.*/).removeLoot(DMC_WEAPONS);
    console.info('[DMCBossLoot] Removed all natural loot drops for 5 DMC weapons (craft-only).');
});
