// server_scripts/epic_mobs/recipes/remove_epic_mobs_open_recipes.js
// Removes the 13 unlocked default crafting/smithing recipes from epic_mobs-1.5.4.jar
// so Tier 5 / boss weapons & cores must be obtained from bosses or Tier 5 chests.

ServerEvents.recipes(event => {
    const REMOVE_OUTPUTS = [
        'epic_mobs:ruby_edge',
        'epic_mobs:froststabber',
        'epic_mobs:radiant_stabber',
        'epic_mobs:tech_core',
        'epic_mobs:tracker',
        'epic_mobs:frostbore',
        'epic_mobs:frost_reaper',
        'epic_mobs:frost_heart',
        'epic_mobs:frost_trident',
        'epic_mobs:bronzeaxe',
        'epic_mobs:karapier',
        'epic_mobs:knightsword',
        'epic_mobs:incrision'
    ];

    REMOVE_OUTPUTS.forEach(id => {
        event.remove({ mod: 'epic_mobs', output: id });
    });
    console.info('[EpicMobs] Removed ' + REMOVE_OUTPUTS.length + ' unlocked default recipes.');
});
