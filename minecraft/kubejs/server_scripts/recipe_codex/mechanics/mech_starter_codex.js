// server_scripts/recipe_codex/mechanics/mech_starter_codex.js
// -----------------------------------------------------------------
// Gives every player 1 recipe_codex:recipe_codex once on their
// very first login to a world.
// -----------------------------------------------------------------

PlayerEvents.loggedIn(event => {
    let player = event.player;
    if (!player) return;
    let pd = player.persistentData || player.getPersistentData();
    if (!pd || pd.getBoolean('received_recipe_codex')) return;
    if (!Item.exists('recipe_codex:recipe_codex')) return;

    pd.putBoolean('received_recipe_codex', true);
    player.give(Item.of('recipe_codex:recipe_codex', 1));
});
