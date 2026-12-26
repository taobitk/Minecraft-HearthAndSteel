// server_scripts/efn/mechanics/mech_duskfire_set_bonus.js
// -----------------------------------------------------------------
// Grants permanent Fire Resistance I (amp 0) & Regeneration II (amp 1)
// while wearing all 4 pieces of efn:duskfire armor.
// -----------------------------------------------------------------

(function () {
    let tickCounter = 0;

    function isFullDuskFire(player) {
        return (
            String(player.headArmorItem.id) === 'efn:duskfire_helmet' &&
            String(player.chestArmorItem.id) === 'efn:duskfire_chestplate' &&
            String(player.legsArmorItem.id) === 'efn:duskfire_leggings' &&
            String(player.feetArmorItem.id) === 'efn:duskfire_boots'
        );
    }

    ServerEvents.tick(event => {
        tickCounter++;
        if (tickCounter % 20 !== 0) return;
        let players = event.server.players;
        for (let i = 0; i < players.size(); i++) {
            let p = players.get(i);
            if (!p || !p.isAlive()) continue;
            if (isFullDuskFire(p)) {
                p.potionEffects.add('minecraft:fire_resistance', 60, 0, true, false);
                p.potionEffects.add('minecraft:regeneration', 60, 1, true, false);
            }
        }
    });
})();
