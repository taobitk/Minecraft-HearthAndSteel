// startup_scripts/minecraft/mechanics/anvil_ban_enchanted_book.js
// -----------------------------------------------------------------
// Bans minecraft:enchanted_book from BOTH slots of the Anvil so
// players enchant via Tool Leveling Table (and never dupe-enchant
// stacked armor in biggerstacks' AnvilMenuMixin).
// -----------------------------------------------------------------

(function () {
    const Items = Java.loadClass('net.minecraft.world.item.Items');

    ForgeEvents.onEvent('net.minecraftforge.event.AnvilUpdateEvent', event => {
        try {
            let left = event.getLeft();
            let right = event.getRight();
            let leftBook = left && !left.isEmpty() && left.getItem() == Items.ENCHANTED_BOOK;
            let rightBook = right && !right.isEmpty() && right.getItem() == Items.ENCHANTED_BOOK;
            if (leftBook || rightBook) {
                event.setCanceled(true);
            }
        } catch (err) {
            console.error('[AnvilBanBook] Error: ' + err);
        }
    });
})();
