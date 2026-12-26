// server_scripts/kubejs/mechanics/mech_harvest_set_bonus.js
// -----------------------------------------------------------------
// Full 4-piece bonus for kubejs:harvest_* (Giáp Thần Nông):
//   - Permanent Venom Ward (food_overhaul:venom_ward) & Speed I
//   - Breaking a mature crop drops +1 extra crop item
// -----------------------------------------------------------------

(function () {
    const CropBlock = Java.loadClass('net.minecraft.world.level.block.CropBlock');
    const IntegerProperty = Java.loadClass('net.minecraft.world.level.block.state.properties.IntegerProperty');
    const ItemEntity = Java.loadClass('net.minecraft.world.entity.item.ItemEntity');
    let tickCounter = 0;

    function isFullHarvest(player) {
        return (
            String(player.headArmorItem.id) === 'kubejs:harvest_helmet' &&
            String(player.chestArmorItem.id) === 'kubejs:harvest_chestplate' &&
            String(player.legsArmorItem.id) === 'kubejs:harvest_leggings' &&
            String(player.feetArmorItem.id) === 'kubejs:harvest_boots'
        );
    }

    ServerEvents.tick(event => {
        tickCounter++;
        if (tickCounter % 20 !== 0) return;
        let players = event.server.players;
        for (let i = 0; i < players.size(); i++) {
            let p = players.get(i);
            if (!p || !p.isAlive()) continue;
            if (isFullHarvest(p)) {
                p.potionEffects.add('minecraft:speed', 60, 0, true, false);
                p.potionEffects.add('food_overhaul:venom_ward', 60, 0, true, false);
            }
        }
    });

    const BONUS_DROP = {
        'minecraft:wheat': 'minecraft:wheat',
        'minecraft:carrots': 'minecraft:carrot',
        'minecraft:potatoes': 'minecraft:potato',
        'minecraft:beetroots': 'minecraft:beetroot',
        'farmersdelight:cabbages': 'farmersdelight:cabbage',
        'farmersdelight:onions': 'farmersdelight:onion',
        'farmersdelight:tomatoes': 'farmersdelight:tomato',
        'farmersdelight:rice_panicles': 'farmersdelight:rice_panicle'
    };

    BlockEvents.broken(event => {
        let player = event.player;
        if (!player || !isFullHarvest(player)) return;
        let block = event.block;
        let id = String(block.id);
        let dropId = BONUS_DROP[id];
        if (!dropId || !Item.exists(dropId)) return;

        let state = block.blockState;
        let isMature = false;
        try {
            if (state.block instanceof CropBlock) {
                isMature = state.block.isMaxAge(state);
            } else {
                state.getProperties().forEach(prop => {
                    if (prop instanceof IntegerProperty && String(prop.getName()) === 'age') {
                        let max = 0;
                        prop.getPossibleValues().forEach(v => { if (Number(v) > max) max = Number(v); });
                        if (Number(state.getValue(prop)) >= max) isMature = true;
                    }
                });
            }
        } catch (e) {}

        if (isMature) {
            let ent = new ItemEntity(
                event.level,
                block.x + 0.5,
                block.y + 0.5,
                block.z + 0.5,
                Item.of(dropId, 1)
            );
            event.level.addFreshEntity(ent);
        }
    });
})();
