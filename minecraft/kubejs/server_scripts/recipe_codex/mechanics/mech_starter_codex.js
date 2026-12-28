// server_scripts/recipe_codex/mechanics/mech_starter_codex.js
// -----------------------------------------------------------------
// Gives every player 1 recipe_codex:recipe_codex once on their
// very first login to a world.
// -----------------------------------------------------------------

PlayerEvents.loggedIn(event => {
    let player = event.player;
    if (!player) return;
    let rawPd = player.getPersistentData ? player.getPersistentData() : null;
    let kjsPd = player.persistentData || null;
    let already = (rawPd && rawPd.getBoolean('received_recipe_codex'))
        || (kjsPd && kjsPd.getBoolean('received_recipe_codex'));
    if (already) return;
    if (!Item.exists('recipe_codex:recipe_codex')) return;

    // Also guard against duplicate if the player already carries a Codex
    let hasBook = player.inventory && player.inventory.count('recipe_codex:recipe_codex') > 0;
    if (rawPd) rawPd.putBoolean('received_recipe_codex', true);
    if (kjsPd) kjsPd.putBoolean('received_recipe_codex', true);
    if (!hasBook) {
        player.give(Item.of('recipe_codex:recipe_codex', 1));
    }
});
