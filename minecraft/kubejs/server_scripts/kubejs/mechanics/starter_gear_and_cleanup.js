// server_scripts/kubejs/mechanics/starter_gear_and_cleanup.js
// 1. Disables efnbossesvjakr's first-join enchanted_golden_apple + 10 XP + welcome advancement
//    and suppresses EFNBOSSES_WARNING while keeping its 5 boss scoreboard teams intact.
// 2. Auto-equips a full Leather Armor set directly onto new players once on first login
//    (moved out of FTB Quests "Quà Khởi Đầu Thợ Săn").

(function () {
    const MinecraftForge = Java.loadClass('net.minecraftforge.common.MinecraftForge');
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    const FLAG_LEATHER = 'starter_leather_equipped';
    const FLAG_TOOLS = 'starter_iron_tools_given';

    const BOSS_TEAMS = [
        'sungandshadows',
        'knave_love_team',
        'dopplegangerandSDT',
        'soulsoftheabyss',
        'vanguardHELL'
    ];

    function disableEfnBossesLoginSpam() {
        let removedGift = false;
        let removedWarn = false;
        try {
            let clsGift = Java.loadClass('net.mcreator.efnbossesvjakr.procedures.GetitemforadvancementProcedure');
            MinecraftForge.EVENT_BUS.unregister(clsGift);
            removedGift = true;
        } catch (e) {
            console.warn('[StarterCleanup] Could not unregister GetitemforadvancementProcedure: ' + e);
        }
        try {
            let clsTeam = Java.loadClass('net.mcreator.efnbossesvjakr.procedures.TeamdopplegangerProcedure');
            MinecraftForge.EVENT_BUS.unregister(clsTeam);
            removedWarn = true;
        } catch (e) {
            console.warn('[StarterCleanup] Could not unregister TeamdopplegangerProcedure: ' + e);
        }
        console.info('[StarterCleanup] Unregistered efnbossesvjakr login handlers: gift=' + removedGift + ', warn=' + removedWarn);
    }

    // Unregister right when scripts load (before players join)
    disableEfnBossesLoginSpam();

    ServerEvents.loaded(event => {
        // Re-ensure the 5 boss teams exist with friendlyFire false (normally created by TeamdopplegangerProcedure)
        for (let i = 0; i < BOSS_TEAMS.length; i++) {
            let t = BOSS_TEAMS[i];
            event.server.runCommandSilent('team add ' + t);
            event.server.runCommandSilent('team modify ' + t + ' friendlyFire false');
        }
        console.info('[StarterCleanup] Ensured 5 efnbossesvjakr boss teams (friendlyFire=false).');
    });

    PlayerEvents.loggedIn(event => {
        let player = event.player;
        if (!player) return;
        let rawPd = player.getPersistentData ? player.getPersistentData() : null;
        let kjsPd = player.persistentData || null;
        if (!rawPd && !kjsPd) return;

        // Belt-and-suspenders flag so EFNBOSSES_WARNING never triggers
        if (rawPd) rawPd.putBoolean('tellyouparticles', true);
        if (kjsPd) kjsPd.putBoolean('tellyouparticles', true);

        let leatherDone = (rawPd && rawPd.getBoolean(FLAG_LEATHER))
            || (kjsPd && kjsPd.getBoolean(FLAG_LEATHER))
            || (player.tags && player.tags.contains(FLAG_LEATHER));
        if (!leatherDone) {
            let pieces = [
                [EquipmentSlot.HEAD, 'minecraft:leather_helmet'],
                [EquipmentSlot.CHEST, 'minecraft:leather_chestplate'],
                [EquipmentSlot.LEGS, 'minecraft:leather_leggings'],
                [EquipmentSlot.FEET, 'minecraft:leather_boots']
            ];
            let equipped = 0;
            for (let i = 0; i < pieces.length; i++) {
                let slot = pieces[i][0];
                let id = pieces[i][1];
                let cur = player.getItemBySlot(slot);
                if (cur == null || cur.isEmpty()) {
                    player.setItemSlot(slot, Item.of(id));
                    equipped++;
                }
            }
            if (rawPd) rawPd.putBoolean(FLAG_LEATHER, true);
            if (kjsPd) kjsPd.putBoolean(FLAG_LEATHER, true);
            if (player.addTag) player.addTag(FLAG_LEATHER);
            console.info('[StarterCleanup] Auto-equipped ' + equipped + ' leather armor pieces on ' + player.name.string);
        }

        let toolsDone = (rawPd && rawPd.getBoolean(FLAG_TOOLS))
            || (kjsPd && kjsPd.getBoolean(FLAG_TOOLS))
            || (player.tags && player.tags.contains(FLAG_TOOLS));
        if (!toolsDone) {
            let pick = Item.of('minecraft:iron_pickaxe').enchant('soulbound:soulbound', 1);
            let axe = Item.of('minecraft:iron_axe').enchant('soulbound:soulbound', 1);
            player.give(pick);
            player.give(axe);
            if (rawPd) rawPd.putBoolean(FLAG_TOOLS, true);
            if (kjsPd) kjsPd.putBoolean(FLAG_TOOLS, true);
            if (player.addTag) player.addTag(FLAG_TOOLS);
            console.info('[StarterCleanup] Granted Soulbound iron pickaxe + iron axe to ' + player.name.string);
        }
    });
})();
