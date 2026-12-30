// startup_scripts/minecraft/mechanics/mech_spawner_limit.js
// -----------------------------------------------------------------
// Limits mob spawners to MAX_SPAWNS mobs per active session.
// Resets counter if the spawner stays idle for RESET_IDLE_TICKS so
// passersby whose mobs despawn do not unfairly burn the budget.
// When the cap is reached, the spawner self-destructs with no drop.
// -----------------------------------------------------------------

(function () {
    var MAX_SPAWNS = 30;
    var RESET_IDLE_TICKS = 6000; // 5 minutes at 20 TPS
    var KEY_COUNT = 'hs_spawner_count';
    var KEY_LAST = 'hs_spawner_last';

    var MobSpawnType = Java.loadClass('net.minecraft.world.entity.MobSpawnType');
    var ServerLevel = Java.loadClass('net.minecraft.server.level.ServerLevel');

    ForgeEvents.onEvent('net.minecraftforge.event.entity.living.MobSpawnEvent$FinalizeSpawn', function (event) {
        try {
            if (event.isSpawnCancelled() || event.isCanceled()) return;
            if (event.getSpawnType() !== MobSpawnType.SPAWNER) return;

            var spawner = event.getSpawner();
            if (spawner == null) return;

            var be = spawner.getSpawnerBlockEntity();
            if (be == null) return;

            var lv = be.getLevel();
            if (lv == null || !(lv instanceof ServerLevel)) return;

            var pos = be.getBlockPos();
            if (lv.isEmptyBlock(pos)) {
                event.setSpawnCancelled(true);
                event.setCanceled(true);
                return;
            }

            var now = Number(typeof lv.getTime === 'function' ? lv.getTime() : lv.m_46467_());
            var data = be.getPersistentData();
            var count = data.getInt(KEY_COUNT);
            var last = data.getLong(KEY_LAST);

            if (data.contains(KEY_LAST) && (now - last) > RESET_IDLE_TICKS) {
                count = 0;
            }

            count = count + 1;
            data.putInt(KEY_COUNT, count);
            data.putLong(KEY_LAST, now);
            be.setChanged();

            if (count >= MAX_SPAWNS) {
                var x = pos.getX() + 0.5;
                var y = pos.getY() + 0.5;
                var z = pos.getZ() + 0.5;
                lv.destroyBlock(pos, false);
                try {
                    lv.getServer().runCommandSilent(
                        'particle minecraft:large_smoke ' + x + ' ' + y + ' ' + z + ' 0.35 0.35 0.35 0.05 18 normal'
                    );
                    lv.getServer().runCommandSilent(
                        'playsound minecraft:block.glass.break block @a ' + x + ' ' + y + ' ' + z + ' 1.0 0.7'
                    );
                } catch (ignored) {}
            }
        } catch (err) {
            console.error('[SpawnerLimit] Error: ' + err);
        }
    });
})();
