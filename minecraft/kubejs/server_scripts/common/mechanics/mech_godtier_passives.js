// server_scripts/common/mechanics/mech_godtier_passives.js
// -----------------------------------------------------------------
// God-tier weapon passives & auto-unlocks:
//   - efn:crimson_moon: 20% lifesteal
//   - wom:satsujin: 30% lifesteal, 50% true damage x1.5,
//     auto-unlock parry_true_damage:true_riposte & epicfight:parrying
//   - wom:antitheus: 50% lifesteal
//   - efn:yamato_dmc_in_sheath / efn:yamato_dmc4_in_sheath:
//     auto-apply all 6 EFN Yamato exclusive enchants + unlock skills
//   - efn:hf_murasama: auto-unlock Murasama exclusive skills
// -----------------------------------------------------------------

(function () {
    const EpicFightCapabilities = Java.loadClass('yesman.epicfight.world.capabilities.EpicFightCapabilities');
    const SkillManager = Java.loadClass('yesman.epicfight.api.data.reloader.SkillManager');
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
    const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
    const EnchantmentHelper = Java.loadClass('net.minecraft.world.item.enchantment.EnchantmentHelper');
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
    const ListTag = Java.loadClass('net.minecraft.nbt.ListTag');

    const LIFESTEAL_RATES = {
        'efn:crimson_moon': 0.20,
        'wom:satsujin': 0.30,
        'wom:antitheus': 0.50
    };

    const EFN_YAMATO_ENCHANTS = [
        'efn:yamato_summoned_sword',
        'efn:yamato_summoned_sword_end',
        'efn:yamato_doppelganger',
        'efn:yamato_judgement_cut_end',
        'efn:yamato_heavy_rain',
        'efn:yamato_guard'
    ];

    const SKILL_UNLOCK_MAP = {
        'wom:satsujin': {
            flag: 'unlocked_satsujin_parry_skills',
            skills: ['parry_true_damage:true_riposte', 'epicfight:parrying'],
            label: 'Satsujin - Parry Skills'
        },
        'efn:yamato_dmc_in_sheath': {
            flag: 'unlocked_efn_yamato_skills',
            skills: ['efn:yamato_step', 'efn:judgementcutend'],
            label: 'EFN Yamato Exclusive Skills'
        },
        'efn:yamato_dmc4_in_sheath': {
            flag: 'unlocked_efn_yamato_skills',
            skills: ['efn:yamato_step', 'efn:judgementcutend'],
            label: 'EFN Yamato Exclusive Skills'
        },
        'efn:hf_murasama': {
            flag: 'unlocked_efn_murasama_skills',
            skills: ['efn:murasama_dodge', 'efn:murasama_parry', 'efn:zansetsu'],
            label: 'HF Murasama Exclusive Skills'
        },
        'cdmoveset:yamato': {
            flag: 'unlocked_cdmoveset_yamato_skills',
            skills: ['cdmoveset:yamato_step', 'cdmoveset:ex_yamato_step'],
            label: 'Yamato Resurrection Exclusive Skills'
        },
        'invincible_dmc:devil_sword_vergil': {
            flag: 'unlocked_invincible_dmc_skills',
            skills: ['invincible_dmc:yamato_step', 'invincible_dmc:instant_judgement_cut_end'],
            label: 'DevilMineCraft Exclusive Skills'
        },
        'invincible_dmc:yamato_dmc4': {
            flag: 'unlocked_invincible_dmc_skills',
            skills: ['invincible_dmc:yamato_step', 'invincible_dmc:instant_judgement_cut_end'],
            label: 'DevilMineCraft Exclusive Skills'
        },
        'invincible_dmc:yamato_dmc5': {
            flag: 'unlocked_invincible_dmc_skills',
            skills: ['invincible_dmc:yamato_step', 'invincible_dmc:instant_judgement_cut_end'],
            label: 'DevilMineCraft Exclusive Skills'
        },
        'invincible_dmc:yamato_dmc5_bd': {
            flag: 'unlocked_invincible_dmc_skills',
            skills: ['invincible_dmc:yamato_step', 'invincible_dmc:instant_judgement_cut_end'],
            label: 'DevilMineCraft Exclusive Skills'
        },
        'invincible_dmc:yamato_dmc5_mini': {
            flag: 'unlocked_invincible_dmc_skills',
            skills: ['invincible_dmc:yamato_step', 'invincible_dmc:instant_judgement_cut_end'],
            label: 'DevilMineCraft Exclusive Skills'
        },
        'wom:satsujin': {
            flag: 'unlocked_wom_ender_step',
            skills: ['wom:ender_step'],
            label: 'Satsujin (Ender Step - 0 Stamina)'
        },
        'wom:moonless': {
            flag: 'unlocked_wom_ender_step',
            skills: ['wom:ender_step'],
            label: 'Moonless (Ender Step)'
        }
    };

    const ENCHANT_TAG = 'godtier_enchants_applied';
    const IS_EFN_YAMATO = {
        'efn:yamato_dmc_in_sheath': true,
        'efn:yamato_dmc4_in_sheath': true
    };

    let trueDmgGuard = false;

    function unlockSkillsFor(player, skillIds, flagKey, label) {
        let pd = player.persistentData || player.getPersistentData();
        if (pd.getBoolean(flagKey)) return false;

        let patch = player.getCapability(EpicFightCapabilities.CAPABILITY_ENTITY).orElse(null);
        if (!patch) return false;
        let skillCap = patch.getSkillCapability();
        if (!skillCap) return false;

        let added = [];
        for (let i = 0; i < skillIds.length; i++) {
            let sid = skillIds[i];
            let sk = SkillManager.getSkill(sid);
            if (sk != null) {
                skillCap.addLearnedSkill(sk);
                added.push(sid);
            }
        }
        pd.putBoolean(flagKey, true);
        if (added.length > 0) {
            try {
                let EpicFightNetworkManager = Java.loadClass('yesman.epicfight.network.EpicFightNetworkManager');
                let SPAddLearnedSkill = Java.loadClass('yesman.epicfight.network.server.SPAddLearnedSkill');
                EpicFightNetworkManager.sendToPlayer(new SPAddLearnedSkill(added), player);
            } catch (syncErr) {
                console.warn('[GodTierPassives] Packet sync failed: ' + syncErr);
            }
            player.tell(Text.of('§6✦ [' + label + '] §aĐã mở khoá skill: §e' + added.join(', ')));
        }
        console.info('[GodTierPassives] Unlocked ' + JSON.stringify(added) + ' for ' + player.name.string);
        return true;
    }

    function applyYamatoEnchants(stack) {
        if (!stack || stack.isEmpty()) return false;
        let nbt = stack.getOrCreateTag();
        if (nbt.getBoolean(ENCHANT_TAG)) return false;

        let enchList = nbt.contains('Enchantments', 9) ? nbt.getList('Enchantments', 10) : new ListTag();
        let applied = 0;
        let i = 0;
        let eid = '';
        let ench = null;
        let entry = null;
        for (i = 0; i < EFN_YAMATO_ENCHANTS.length; i++) {
            eid = EFN_YAMATO_ENCHANTS[i];
            ench = ForgeRegistries.ENCHANTMENTS.getValue(new ResourceLocation(eid));
            if (ench != null && EnchantmentHelper.getItemEnchantmentLevel(ench, stack) < 1) {
                entry = new CompoundTag();
                entry.putString('id', eid);
                entry.putShort('lvl', 1);
                enchList.add(entry);
                applied++;
            }
        }
        if (applied > 0) {
            nbt.put('Enchantments', enchList);
        }
        nbt.putBoolean(ENCHANT_TAG, true);
        return applied > 0;
    }

    function inspectPlayerInventory(player) {
        if (!player || player.level.isClientSide()) return;
        let inv = player.inventory;
        let size = inv.getContainerSize();
        let i = 0;
        let st = null;
        let id = '';
        let cfg = null;
        for (i = 0; i < size; i++) {
            st = inv.getItem(i);
            if (st == null || st.isEmpty()) continue;
            id = String(st.getId());
            if (IS_EFN_YAMATO[id]) {
                if (applyYamatoEnchants(st)) {
                    player.tell(Text.of('§b✦ [EFN Yamato] §aĐã tự động gắn trọn bộ enchant độc quyền cho §f' + id));
                }
            }
            cfg = SKILL_UNLOCK_MAP[id];
            if (cfg) {
                unlockSkillsFor(player, cfg.skills, cfg.flag, cfg.label);
            }
        }
    }

    // Export helpers for automated verification tests
    global.godtierApplyYamatoEnchants = applyYamatoEnchants;
    global.godtierInspectInventory = inspectPlayerInventory;

    EntityEvents.hurt(event => {
        if (trueDmgGuard) return;
        let source = event.source;
        if (!source) return;
        let attacker = source.getActual ? source.getActual() : source.actual;
        let isSquadAlly = attacker && attacker.tags && attacker.tags.contains('squad_ally');
        if (!attacker || (!attacker.isPlayer() && !isSquadAlly)) return;

        let target = event.entity;
        if (!target || target.level.isClientSide()) return;

        let mainHand = attacker.mainHandItem;
        if (!mainHand || mainHand.isEmpty()) return;
        let wid = String(mainHand.getId());

        let lsRate = LIFESTEAL_RATES[wid];
        if (!lsRate && wid !== 'wom:satsujin') return;

        let dmg = Number(event.damage);
        if (dmg <= 0) return;

        let effectiveDmg = dmg;

        // wom:satsujin: 50% chance to deal 1.5x TRUE DAMAGE (bypassing armor)
        if (wid === 'wom:satsujin' && Math.random() < 0.50) {
            let rawAtk = dmg;
            try {
                let attrVal = Number(attacker.getAttributeValue('minecraft:generic.attack_damage'));
                if (attrVal > rawAtk) rawAtk = attrVal;
            } catch (e) {}

            let trueTotal = rawAtk * 1.5;
            effectiveDmg = trueTotal;

            if (target.health <= trueTotal) {
                // Ensure the normal hit kills the target so player keeps loot/XP credit
                event.damage = Math.max(dmg, target.health * 4.0);
            } else if (trueTotal > dmg) {
                let extraBypass = trueTotal - dmg;
                trueDmgGuard = true;
                try {
                    target.setHealth(Math.max(1.0, target.health - extraBypass));
                } finally {
                    trueDmgGuard = false;
                }
            }
        }

        // Lifesteal based on effective damage dealt
        if (lsRate > 0) {
            let heal = effectiveDmg * lsRate;
            if (heal > 0) {
                attacker.heal(heal);
            }
        }
    });

    PlayerEvents.inventoryChanged(event => {
        try {
            inspectPlayerInventory(event.player);
        } catch (err) {
            console.error('[GodTierPassives] inventoryChanged error: ' + err);
        }
    });

    PlayerEvents.loggedIn(event => {
        let player = event.player;
        event.server.scheduleInTicks(25, () => {
            try {
                inspectPlayerInventory(player);
            } catch (err) {
                console.error('[GodTierPassives] loggedIn error: ' + err);
            }
        });
    });

    console.info('[GodTierPassives] Loaded lifesteal, Satsujin true damage, and auto-unlocks.');
})();
