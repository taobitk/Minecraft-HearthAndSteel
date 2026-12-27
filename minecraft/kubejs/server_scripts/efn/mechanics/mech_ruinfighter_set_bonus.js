// server_scripts/efn/mechanics/mech_ruinfighter_set_bonus.js
// -----------------------------------------------------------------
// Grants permanent Speed I (amp 0) & Regeneration II (amp 1)
// while wearing all 4 pieces of efn:ruinfighter armor.
// -----------------------------------------------------------------

(function () {
    const PathfinderMob = Java.loadClass('net.minecraft.world.entity.PathfinderMob');
    let tickCounter = 0;

    function isFullRuinFighter(entity) {
        if (!entity) return false;
        return (
            String(entity.headArmorItem.id) === 'efn:ruinfighter_helmet' &&
            String(entity.chestArmorItem.id) === 'efn:ruinfighter_chestplate' &&
            String(entity.legsArmorItem.id) === 'efn:ruinfighter_leggings' &&
            String(entity.feetArmorItem.id) === 'efn:ruinfighter_boots'
        );
    }

    function applyRuinfighterSetBonus(entity) {
        if (!entity || !entity.isAlive() || !isFullRuinFighter(entity)) return false;
        entity.potionEffects.add('minecraft:speed', 60, 0, true, false);
        entity.potionEffects.add('minecraft:regeneration', 60, 1, true, false);
        return true;
    }

    global.applyRuinfighterSetBonus = applyRuinfighterSetBonus;

    ServerEvents.tick(event => {
        tickCounter++;
        if (tickCounter % 20 !== 0) return;
        let players = event.server.players;
        for (let i = 0; i < players.size(); i++) {
            let p = players.get(i);
            if (!p || !p.isAlive()) continue;
            applyRuinfighterSetBonus(p);
            let allies = p.level.getEntitiesOfClass(PathfinderMob, p.boundingBox.inflate(48.0),
                e => e.isAlive() && e.tags.contains('squad_ally'));
            for (let j = 0; j < allies.size(); j++) {
                applyRuinfighterSetBonus(allies.get(j));
            }
        }
    });
})();
