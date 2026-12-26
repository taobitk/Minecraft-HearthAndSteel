// server_scripts/efnbossesvjakr/mechanics/mech_direct_altar_summon.js
// -----------------------------------------------------------------
// Overrides all 7 boss altar blocks (6 efnbossesvjakr + 1 Essence) so
// right-clicking IMMEDIATELY spawns the boss (no chat prompt / item needed!).
// Includes 32-block duplicate guard so spam-clicking won't stack bosses.
// -----------------------------------------------------------------

(function () {
    const ET = Java.loadClass('net.minecraft.world.entity.EntityType');
    const MobSpawnType = Java.loadClass('net.minecraft.world.entity.MobSpawnType');
    const BlockPos = Java.loadClass('net.minecraft.core.BlockPos');

    const ALTAR_TO_LA_BOSS = {
        'efnbossesvjakr:vergilchair': { id: 'efnbossesvjakr:vergil_la', name: 'Vergil (LA)' },
        'efnbossesvjakr:vergilsrootreealtar': { id: 'efnbossesvjakr:vergil_la', name: 'Vergil (LA)' },
        'efnbossesvjakr:raidenspawnblock_la': { id: 'efnbossesvjakr:raidenphase_3la', name: 'Raiden (LA)' },
        'efnbossesvjakr:jetstreamsam_l_aspawnblock': { id: 'efnbossesvjakr:jetstream_samla', name: 'Jetstream Sam (LA)' },
        'efnbossesvjakr:sungaltarla': { id: 'efnbossesvjakr:sung_jinwoo_la_phase_2', name: 'Sung Jin-Woo (LA)' },
        'efnbossesvjakr:theknavelaspawnblock': { id: 'efnbossesvjakr:the_knave_la', name: 'The Knave (LA)' },
        'essence:block_of_enlightenment': { id: 'essence:enlightened_one', name: 'The Enlightened One' }
    };

    function summonFromAltar(level, player, blockId, pos) {
        let cfg = ALTAR_TO_LA_BOSS[blockId];
        if (!cfg) return false;

        let opt = ET.byString(cfg.id);
        if (!opt.isPresent()) return false;
        let targetType = opt.get();

        let nearby = level.getEntitiesWithin(player.boundingBox.inflate(32));
        for (let i = 0; i < nearby.size(); i++) {
            let e = nearby.get(i);
            if (e && e.isAlive() && String(e.getType()) === cfg.id) {
                player.tell(Text.of('§e[Altar Boss] §f' + cfg.name + ' đã xuất hiện ở gần đây rồi!'));
                return false;
            }
        }

        let spPos = new BlockPos(pos.getX(), pos.getY() + 2, pos.getZ());
        let spawned = targetType.spawn(level, spPos, MobSpawnType.COMMAND);
        if (spawned != null) {
            player.playSound('minecraft:entity.wither.spawn', 0.8, 1.0);
            player.tell(Text.of('§d✦ [Altar Boss] §6Đã triệu hồi §c§l' + cfg.name + '§r§6!'));
            return true;
        }
        return false;
    }

    global.directSummonFromAltar = summonFromAltar;

    BlockEvents.rightClicked(event => {
        if (event.level.clientSide) return;
        if (event.hand != 'MAIN_HAND') return;
        let blockId = String(event.block.id);
        if (!ALTAR_TO_LA_BOSS[blockId]) return;

        summonFromAltar(event.level, event.player, blockId, event.block.pos);
        event.cancel();
    });

    console.info('[DirectAltarSummon] Enabled 1-click spawn on all 7 boss altars (6 efnbossesvjakr + essence:block_of_enlightenment).');
})();
