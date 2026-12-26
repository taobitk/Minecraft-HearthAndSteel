// server_scripts/efn/mechanics/mech_ruinfighter_set_bonus.js
// -----------------------------------------------------------------
// Grants permanent Speed I (amp 0) & Regeneration II (amp 1)
// while wearing all 4 pieces of efn:ruinfighter armor.
// -----------------------------------------------------------------

(function () {
    let tickCounter = 0;

    function isFullRuinFighter(player) {
        return (
            String(player.headArmorItem.id) === 'efn:ruinfighter_helmet' &&
            String(player.chestArmorItem.id) === 'efn:ruinfighter_chestplate' &&
            String(player.legsArmorItem.id) === 'efn:ruinfighter_leggings' &&
            String(player.feetArmorItem.id) === 'efn:ruinfighter_boots'
        );
    }

    ServerEvents.tick(event => {
        tickCounter++;
        if (tickCounter % 20 !== 0) return;
        let players = event.server.players;
        for (let i = 0; i < players.size(); i++) {
            let p = players.get(i);
            if (!p || !p.isAlive()) continue;
            if (isFullRuinFighter(p)) {
                p.potionEffects.add('minecraft:speed', 60, 0, true, false);
                p.potionEffects.add('minecraft:regeneration', 60, 1, true, false);
            }
        }
    });
})();
