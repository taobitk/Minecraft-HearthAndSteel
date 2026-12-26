// server_scripts/essence/recipes/remove_call_of_enlightened.js
// -----------------------------------------------------------------
// Removes crafting recipe for essence:call_of_the_enlightened because
// essence:block_of_enlightenment now spawns The Enlightened One
// directly on right-click via mech_direct_altar_summon.js.
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    event.remove({ output: 'essence:call_of_the_enlightened' });
});
