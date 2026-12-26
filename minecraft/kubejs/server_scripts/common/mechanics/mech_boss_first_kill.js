// priority: -50
// server_scripts/common/mechanics/mech_boss_first_kill.js
// -----------------------------------------------------------------
// Per-player First-Kill Exclusive Weapon Rewards (14 bosses):
//   - Tracked in player.persistentData.boss_first_kills (CompoundTag)
//   - First time a player kills each boss -> 100% exclusive weapon
//     given directly + server-wide celebration message & sound.
//   - All 14 exclusive weapons have their crafting recipes removed so
//     they can ONLY be earned by conquering their respective boss.
// -----------------------------------------------------------------

(function () {
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');

    const FIRST_KILL_KEY = 'boss_first_kills';

    const BOSS_EXCLUSIVES = {
        // Boss Nhẹ (800-850 HP)
        'epic_mobs:karin':                { weapon: 'epic_mobs:karapier',            label: 'Karin' },
        'epic_mobs:phoenix_fight':        { weapon: 'epic_mobs:emerald_machete',     label: 'General Phoenix' },
        'epic_mobs:bronzer':              { weapon: 'epic_mobs:bronzeaxe',           label: 'Bronze Champion' },
        'epic_mobs:frost_knight':         { weapon: 'epic_mobs:froststabber',        label: 'Frost Knight (P1)' },
        'epic_mobs:the_knight':           { weapon: 'epic_mobs:knightsword',         label: 'The Knight' },
        // Boss Trung (1,200-1,300 HP)
        'epic_mobs:black_hat':            { weapon: 'epic_mobs:the_gun',             label: 'Hunter Corvus (Black Hat)' },
        'epic_mobs:infernal_fight':       { weapon: 'epic_mobs:trailblaze',          label: 'Dragon Huntress Infernal' },
        'epic_mobs:frost_marshall_fight': { weapon: 'epic_mobs:frost_trident',       label: 'Frost Marshal Orion' },
        'epic_mobs:tech_knight':          { weapon: 'efn:exsiliumgladius',           label: 'Tech Knight' },
        // Boss Đỉnh (1,500-1,800 HP)
        'epic_mobs:frost_knight_reborn':  { weapon: 'epic_mobs:frost_reaver',        label: 'Frost Knight: Reborn' },
        'epicfight_arachne:arachne':      { weapon: 'epicfight_dd:sanguineus',       label: 'Arachne' },
        'epicfight_leonidas:leonidas':    { weapon: 'efn:flag_bearer',               label: 'Leonidas' },
        // Essence Bosses
        'essence:enlightened_one':        { weapon: 'essence:enlightened_staff',     label: 'Enlightened One' },
        'essence:withered_slave_knight':  { weapon: 'essence:withered_greataxe',     label: 'Withered Slave Knight' }
    };

    // Per-player First-Kill Reward Bundles for 8 main efnbossesvjakr Legendary Bosses
    const EFN_LEGEND_BUNDLES = {
        'efnbossesvjakr:sung_jinwoo_la_phase_2': { label: 'Sung Jin-Woo (Peak)', essT5: 2, mythic: 1, netherite: 3, diamond: 6 },
        'efnbossesvjakr:raidenphase_3la':        { label: 'Raiden (Peak)',       essT5: 2, mythic: 1, netherite: 3, diamond: 6 },
        'efnbossesvjakr:jetstream_samla':        { label: 'Jetstream Sam (Peak)',essT5: 2, mythic: 1, netherite: 3, diamond: 6 },
        'efnbossesvjakr:vergil_la':              { label: 'Vergil',              essT5: 1, mythic: 1, netherite: 2, diamond: 4 },
        'efnbossesvjakr:kratos_la':              { label: 'Kratos',              essT5: 1, mythic: 1, netherite: 2, diamond: 4 },
        'efnbossesvjakr:the_knave_la':           { label: 'The Knave',           essT5: 1, mythic: 1, netherite: 2, diamond: 4 },
        'efnbossesvjakr:sekiro':                 { label: 'Sekiro',              essT5: 1, mythic: 1, netherite: 2, diamond: 4 },
        'efnbossesvjakr:souloftheabyss':         { label: 'Soul of the Abyss',   essT5: 1, mythic: 1, netherite: 2, diamond: 4 }
    };

    function tryGrantLegendBundle(player, bossId, server) {
        if (!player || !bossId) return false;
        let bundle = EFN_LEGEND_BUNDLES[bossId];
        if (!bundle) return false;

        let pd = player.persistentData || player.getPersistentData();
        let fk = pd.contains(FIRST_KILL_KEY, 10) ? pd.getCompound(FIRST_KILL_KEY) : new CompoundTag();
        if (fk.getBoolean(bossId)) return false;

        fk.putBoolean(bossId, true);
        pd.put(FIRST_KILL_KEY, fk);

        for (let i = 0; i < bundle.essT5; i++) {
            let ess = global.createStatEssence ? global.createStatEssence(5) : Item.of('kubejs:stat_essence', 1);
            player.give(ess);
        }
        if (bundle.mythic > 0) player.give(Item.of('kubejs:mythic_scroll', bundle.mythic));
        if (bundle.netherite > 0) player.give(Item.of('minecraft:netherite_ingot', bundle.netherite));
        if (bundle.diamond > 0) player.give(Item.of('minecraft:diamond', bundle.diamond));

        player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 0.85);
        let msg = '§d✦ [Huyền Thoại Lần Đầu] §e' + player.name.string
            + ' §7lần đầu chinh phục §c' + bundle.label
            + ' §7→ nhận §6' + bundle.essT5 + ' Tinh Chất T5§7, §d' + bundle.mythic + ' Cổ Thư Thần Binh§7, §8'
            + bundle.netherite + ' Netherite§7, §b' + bundle.diamond + ' Kim Cương';
        if (server) server.tell(Text.of(msg));
        else player.tell(Text.of(msg));
        console.info('[BossFirstKill] Granted EFN legend bundle to ' + player.name.string + ' for ' + bossId);
        return true;
    }

    function tryGrantFirstKill(player, bossId, server) {
        if (!player || !bossId) return false;
        let entry = BOSS_EXCLUSIVES[bossId];
        if (!entry) return false;
        if (!Item.exists(entry.weapon)) {
            console.warn('[BossFirstKill] Missing item: ' + entry.weapon);
            return false;
        }

        let pd = player.persistentData || player.getPersistentData();
        let fk = pd.contains(FIRST_KILL_KEY, 10) ? pd.getCompound(FIRST_KILL_KEY) : new CompoundTag();
        if (fk.getBoolean(bossId)) return false;

        fk.putBoolean(bossId, true);
        pd.put(FIRST_KILL_KEY, fk);

        let stack = Item.of(entry.weapon, 1);
        player.give(stack);
        player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 0.9);

        let msg = '§6✦ [Chiến Công Lần Đầu] §e' + player.name.string
            + ' §7lần đầu hạ gục §c' + entry.label
            + ' §7và nhận vũ khí độc quyền: §b§l' + entry.weapon;
        if (server) {
            server.tell(Text.of(msg));
        } else {
            player.tell(Text.of(msg));
        }
        console.info('[BossFirstKill] Granted ' + entry.weapon + ' to ' + player.name.string + ' for ' + bossId);
        return true;
    }

    global.BOSS_FIRST_KILL_MAP = BOSS_EXCLUSIVES;
    global.EFN_LEGEND_BUNDLES = EFN_LEGEND_BUNDLES;
    global.tryGrantBossFirstKill = tryGrantFirstKill;
    global.tryGrantLegendBundle = tryGrantLegendBundle;

    // Ensure none of the 14 exclusive weapons can be crafted from any mod recipe
    ServerEvents.recipes(event => {
        let keys = Object.keys(BOSS_EXCLUSIVES);
        for (let i = 0; i < keys.length; i++) {
            let wid = BOSS_EXCLUSIVES[keys[i]].weapon;
            event.remove({ output: wid });
        }
        console.info('[BossFirstKill] Removed crafting recipes for ' + keys.length + ' exclusive boss weapons.');
    });

    EntityEvents.death(event => {
        let target = event.entity;
        if (!target || target.level.isClientSide()) return;
        let bossId = String(target.getType());
        if (!BOSS_EXCLUSIVES[bossId] && !EFN_LEGEND_BUNDLES[bossId]) return;

        let source = event.source;
        if (!source) return;
        let killer = source.getActual ? source.getActual() : source.actual;
        if (!killer || !killer.isPlayer()) {
            killer = source.player;
        }
        if (!killer || !killer.isPlayer()) return;

        let srv = event.server || target.level.server;
        if (BOSS_EXCLUSIVES[bossId]) tryGrantFirstKill(killer, bossId, srv);
        if (EFN_LEGEND_BUNDLES[bossId]) tryGrantLegendBundle(killer, bossId, srv);
    });

    console.info('[BossFirstKill] Loaded 14 per-player first-kill exclusive boss rewards.');
})();
