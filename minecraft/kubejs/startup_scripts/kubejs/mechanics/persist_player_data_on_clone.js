// startup_scripts/kubejs/mechanics/persist_player_data_on_clone.js
// -----------------------------------------------------------------
// ForgeEvents ONLY exists in startup_scripts (NOT server_scripts!).
// Copies persistent player progression NBT across death / respawn:
//   - statEssence (Stat Essence HP/DMG/SPD)
//   - hunter_origin_data (Thợ Săn points & 6 capped stats)
//   - boss_first_kills (First-kill exclusive boss tracker)
// -----------------------------------------------------------------

; (function () {
    const COMPOUND_KEYS = ['statEssence', 'hunter_origin_data', 'boss_first_kills'];
    const BOOL_KEYS = [
        'received_recipe_codex',
        'starter_leather_equipped',
        'starter_iron_tools_given',
        'origin_iron_armor_given',
        'starter_skills_granted_v2'
    ];

    function copyKeys(src, dst) {
        if (!src || !dst) return;
        for (let i = 0; i < COMPOUND_KEYS.length; i++) {
            let k = COMPOUND_KEYS[i];
            if (src.contains(k, 10)) {
                dst.put(k, src.getCompound(k).copy());
            }
        }
        for (let j = 0; j < BOOL_KEYS.length; j++) {
            let bk = BOOL_KEYS[j];
            if (src.getBoolean(bk)) {
                dst.putBoolean(bk, true);
            }
        }
    }

    ForgeEvents.onEvent('net.minecraftforge.event.entity.player.PlayerEvent$Clone', event => {
        try {
            let oldP = event.getOriginal();
            let newP = event.getEntity();
            if (!oldP || !newP || newP.level.isClientSide()) return;

            let oldRaw = oldP.getPersistentData();
            let newRaw = newP.getPersistentData();
            copyKeys(oldRaw, newRaw);

            // Also cover KubeJS's nested KubeJSPersistentData compound if used
            if (oldP.persistentData && newP.persistentData) {
                copyKeys(oldP.persistentData, newP.persistentData);
            }
            if (oldRaw && oldRaw.contains('KubeJSPersistentData', 10)) {
                let kjsOld = oldRaw.getCompound('KubeJSPersistentData');
                let kjsNew = newRaw.contains('KubeJSPersistentData', 10)
                    ? newRaw.getCompound('KubeJSPersistentData')
                    : kjsOld.copy();
                copyKeys(kjsOld, kjsNew);
                newRaw.put('KubeJSPersistentData', kjsNew);
            }
        } catch (err) {
            console.error('[PersistOnClone] Error copying player data: ' + err);
        }
    });
})();
