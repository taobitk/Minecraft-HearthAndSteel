// client_scripts/hide_removed_essence_items.js
// -----------------------------------------------------------------
// Hides essence:call_of_the_enlightened from JEI since it is no
// longer needed to summon The Enlightened One.
// -----------------------------------------------------------------

JEIEvents.hideItems(event => {
    event.hide('essence:call_of_the_enlightened');
    event.hide('efn:arc_tachi');
});
