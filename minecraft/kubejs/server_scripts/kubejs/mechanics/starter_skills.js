// server_scripts/kubejs/mechanics/starter_skills.js
// Grants starter Epic Fight skills ONCE per player on first login:
//   - Equipped & learned: epicfight:guard (GUARD slot), epicfight:roll (DODGE slot)
//   - Learned only: epicfight:step (player can swap roll <-> step freely)
// Sends Epic Fight SPAddLearnedSkill & SPChangeSkill packets directly so client
// HUD & skill screen update immediately without relogging.

(function () {
    const EpicFightCapabilities = Java.loadClass('yesman.epicfight.world.capabilities.EpicFightCapabilities');
    const SkillManager = Java.loadClass('yesman.epicfight.api.data.reloader.SkillManager');
    const SkillSlots = Java.loadClass('yesman.epicfight.skill.SkillSlots');
    const EpicFightNetworkManager = Java.loadClass('yesman.epicfight.network.EpicFightNetworkManager');
    const SPAddLearnedSkill = Java.loadClass('yesman.epicfight.network.server.SPAddLearnedSkill');
    const SPChangeSkill = Java.loadClass('yesman.epicfight.network.server.SPChangeSkill');

    const FLAG_KEY = 'starter_skills_granted_v2';

    function grantSkillToSlot(patch, slot, skillId) {
        let skill = SkillManager.getSkill(skillId);
        if (!skill) {
            console.warn('[StarterSkills] Missing skill: ' + skillId);
            return null;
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
        return skill;
    }

    global.grantStarterSkillsIfFirstJoin = (player, server) => {
        if (!player) return false;
        let pd = player.persistentData || player.getPersistentData();
        if (pd.getBoolean(FLAG_KEY)) return false;

        let patch = player.getCapability(EpicFightCapabilities.CAPABILITY_ENTITY).orElse(null);
        if (!patch) return false;

        let skGuard = grantSkillToSlot(patch, SkillSlots.GUARD, 'epicfight:guard');
        let skRoll = grantSkillToSlot(patch, SkillSlots.DODGE, 'epicfight:roll');
        let skStep = grantSkillToSlot(patch, null, 'epicfight:step');

        let learned = [];
        if (skGuard) learned.push('epicfight:guard');
        if (skRoll) learned.push('epicfight:roll');
        if (skStep) learned.push('epicfight:step');

        // Send direct Epic Fight packets so client learns & equips all 3 immediately
        let syncOk = false;
        try {
            if (learned.length > 0) {
                EpicFightNetworkManager.sendToPlayer(new SPAddLearnedSkill(learned), player);
            }
            if (skGuard) {
                EpicFightNetworkManager.sendToPlayer(new SPChangeSkill(SkillSlots.GUARD, player.getId(), skGuard), player);
            }
            if (skRoll) {
                EpicFightNetworkManager.sendToPlayer(new SPChangeSkill(SkillSlots.DODGE, player.getId(), skRoll), player);
            }
            syncOk = true;
        } catch (err) {
            console.error('[StarterSkills] Packet sync failed: ' + err);
        }

        pd.putBoolean(FLAG_KEY, true);

        console.info('[StarterSkills] Granted to ' + player.name.string
            + ' (guard=' + (skGuard != null)
            + ', roll=' + (skRoll != null)
            + ', step=' + (skStep != null)
            + ', syncOk=' + syncOk + ')');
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

    console.info('[StarterSkills] Loaded one-time starter skills handler (v2 with direct packet sync).');
})();
