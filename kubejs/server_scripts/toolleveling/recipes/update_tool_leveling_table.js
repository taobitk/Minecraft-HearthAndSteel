// server_scripts/toolleveling/recipes/update_tool_leveling_table.js
// -----------------------------------------------------------------
// Simplifies toolleveling:tool_leveling_table recipe to:
//   3 Books + 1 Diamond + 3 Iron Ingots
// -----------------------------------------------------------------

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('toolleveling')) return;
    if (!Item.exists('toolleveling:tool_leveling_table')) return;

    event.remove({ id: 'toolleveling:tool_leveling_table' });
    event.remove({ output: 'toolleveling:tool_leveling_table' });

    event.shaped('toolleveling:tool_leveling_table', [
        'BBB',
        ' D ',
        'III'
    ], {
        B: 'minecraft:book',
        D: 'minecraft:diamond',
        I: 'minecraft:iron_ingot'
    }).id('kubejs:craft_tool_leveling_table');
});
