// server_scripts/kubejs/mechanics/starter_skills.js
// Grants starter Epic Fight skills ONCE per player on first login:
//   - Equipped & learned: epicfight:guard (GUARD slot), epicfight:roll (DODGE slot)
//   - Learned only: epicfight:step (player can swap roll <-> step freely)
// Guarded by player.persistentData.starter_skills_granted so relogging never re-runs.

(function () {
    const EpicFightCapabilities = Java.loadClass('yesman.epicfight.world.capabilities.EpicFightCapabilities');
    const SkillManager = Java.loadClass('yesman.epicfight.api.data.reloader.SkillManager');
    const SkillSlots = Java.loadClass('yesman.epicfight.skill.SkillSlots');

    const FLAG_KEY = 'starter_skills_granted';

    function grantSkillToSlot(patch, slot, skillId) {
        let skill = SkillManager.getSkill(skillId);
        if (!skill) {
            console.warn('[StarterSkills] Missing skill: ' + skillId);
            return false;
        }
        let skillCap = patch.getSkillCapability();
        if (skillCap) {
            skillCap.addLearnedSkill(skill);
        }
        if (slot != null) {
            let container = patch['getSkill(yesman.epicfight.skill.SkillSlot)'](slot);
            if (container) {
                container.setSkill(skill);
            }
        }
        return true;
    }

    global.grantStarterSkillsIfFirstJoin = (player, server) => {
        if (!player) return false;
        let pd = player.persistentData || player.getPersistentData();
        if (pd.getBoolean(FLAG_KEY)) return false;

        let patch = player.getCapability(EpicFightCapabilities.CAPABILITY_ENTITY).orElse(null);
        if (!patch) return false;

        let okGuard = grantSkillToSlot(patch, SkillSlots.GUARD, 'epicfight:guard');
        let okRoll = grantSkillToSlot(patch, SkillSlots.DODGE, 'epicfight:roll');
        let okStep = grantSkillToSlot(patch, null, 'epicfight:step');

        pd.putBoolean(FLAG_KEY, true);

        // Sync via Epic Fight command so client HUD updates immediately without relog
        if (server) {
            try {
                let name = String(player.gameProfile.name);
                server.runCommandSilent('epicfight skill add ' + name + ' guard epicfight:guard');
                server.runCommandSilent('epicfight skill add ' + name + ' dodge epicfight:roll');
            } catch (e) {
                // Non-fatal: capability & learned skills are already saved server-side
            }
        }

        console.info('[StarterSkills] Granted to ' + player.name.string
            + ' (guard=' + okGuard + ', roll=' + okRoll + ', step=' + okStep + ')');
        return true;
    };

    PlayerEvents.loggedIn(event => {
        let player = event.player;
        let server = event.server;
        let pd = player.persistentData || player.getPersistentData();
        if (pd.getBoolean(FLAG_KEY)) return;

        // Slight delay (20 ticks) so client capability is fully initialized on first join
        server.scheduleInTicks(20, () => {
            try {
                global.grantStarterSkillsIfFirstJoin(player, server);
            } catch (err) {
                console.error('[StarterSkills] Error granting starter skills: ' + err);
            }
        });
    });

    console.info('[StarterSkills] Loaded one-time starter skills handler.');
})();
