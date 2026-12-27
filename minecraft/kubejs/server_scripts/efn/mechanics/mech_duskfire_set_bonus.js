// server_scripts/efn/mechanics/mech_duskfire_set_bonus.js
// -----------------------------------------------------------------
// Grants permanent Fire Resistance I (amp 0) & Regeneration II (amp 1)
// while wearing all 4 pieces of efn:duskfire armor.
// -----------------------------------------------------------------

(function () {
    const PathfinderMob = Java.loadClass('net.minecraft.world.entity.PathfinderMob');
    let tickCounter = 0;

    function isFullDuskFire(entity) {
        if (!entity) return false;
        return (
            String(entity.headArmorItem.id) === 'efn:duskfire_helmet' &&
            String(entity.chestArmorItem.id) === 'efn:duskfire_chestplate' &&
            String(entity.legsArmorItem.id) === 'efn:duskfire_leggings' &&
            String(entity.feetArmorItem.id) === 'efn:duskfire_boots'
        );
    }

    function applyDuskfireSetBonus(entity) {
        if (!entity || !entity.isAlive() || !isFullDuskFire(entity)) return false;
        entity.potionEffects.add('minecraft:fire_resistance', 60, 0, true, false);
        entity.potionEffects.add('minecraft:regeneration', 60, 1, true, false);
        return true;
    }

    global.applyDuskfireSetBonus = applyDuskfireSetBonus;

    ServerEvents.tick(event => {
        tickCounter++;
        if (tickCounter % 20 !== 0) return;
        let players = event.server.players;
        for (let i = 0; i < players.size(); i++) {
            let p = players.get(i);
            if (!p || !p.isAlive()) continue;
            applyDuskfireSetBonus(p);
            let allies = p.level.getEntitiesOfClass(PathfinderMob, p.boundingBox.inflate(48.0),
                e => e.isAlive() && e.tags.contains('squad_ally'));
            for (let j = 0; j < allies.size(); j++) {
                applyDuskfireSetBonus(allies.get(j));
            }
        }
    });
})();
