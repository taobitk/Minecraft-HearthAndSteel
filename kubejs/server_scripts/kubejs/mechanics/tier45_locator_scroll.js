// server_scripts/kubejs/mechanics/tier45_locator_scroll.js
// Right-click handler for kubejs:tier45_locator_scroll:
//   - Unused scroll: picks a random Tier 4/5 Overworld structure whose (X, Z) has not been
//     issued before on this server (stored in server.persistentData), writes name/tier/coords
//     into NBT Name + Lore (so it stops stacking), and prints coordinates in chat.
//   - Already-bound scroll: re-displays the stored coordinates in chat without re-rolling.

(function () {
    const BlockPos = Java.loadClass('net.minecraft.core.BlockPos');
    const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
    const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey');
    const Registries = Java.loadClass('net.minecraft.core.registries.Registries');
    const HolderSet = Java.loadClass('net.minecraft.core.HolderSet');
    const JavaList = Java.loadClass('java.util.List');
    const ListTag = Java.loadClass('net.minecraft.nbt.ListTag');
    const StringTag = Java.loadClass('net.minecraft.nbt.StringTag');
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');

    const USED_KEY = 'tier45_locator_used_coords';
    const SEARCH_RADIUS_CHUNKS = 150;
    const MIN_OFFSET_BLOCKS = 900;
    const MAX_OFFSET_BLOCKS = 4200;
    const MAX_ATTEMPTS = 12;

    const STRUCTURES_T45 = [
        // Tier 4
        { id: 'betterstrongholds:stronghold', name: 'Đại Pháo Đài', tier: 4 },
        { id: 'betteroceanmonuments:ocean_monument', name: 'Đền Đại Dương', tier: 4 },
        { id: 'illagerinvasion:illager_fort', name: 'Pháo Đài Illager', tier: 4 },
        { id: 'illagerinvasion:illusioner_tower', name: 'Tháp Ảo Thuật', tier: 4 },
        { id: 'dungeons_arise:illager_hall', name: 'Đại Sảnh Illager', tier: 4 },
        { id: 'dungeons_arise:bandit_village', name: 'Làng Thảo Khấu', tier: 4 },
        { id: 'dungeons_arise:heavenly_challenger', name: 'Tàu Bay Challenger', tier: 4 },
        { id: 'dungeons_arise:heavenly_conqueror', name: 'Tàu Bay Conqueror', tier: 4 },
        { id: 'dungeons_arise:mechanical_nest', name: 'Tổ Máy Cơ Giới', tier: 4 },
        { id: 'dungeons_arise:aviary', name: 'Đấu Trường Không Trung', tier: 4 },
        { id: 'dungeons_arise:thornborn_towers', name: 'Tháp Gai Thornborn', tier: 4 },
        { id: 'dungeons_arise_seven_seas:pirate_junk', name: 'Tàu Hải Tặc Hạng Nặng', tier: 4 },
        { id: 'dungeons_arise_seven_seas:victory_frigate', name: 'Đại Chiến Hạm Victory', tier: 4 },
        // Tier 5
        { id: 'minecraft:ancient_city', name: 'Thành Phố Cổ Đại', tier: 5 },
        { id: 'betterdeserttemples:desert_temple', name: 'Lăng Mộ Pharaoh', tier: 5 },
        { id: 'dungeons_arise:shiraz_palace', name: 'Cung Điện Shiraz', tier: 5 },
        { id: 'dungeons_arise:foundry', name: 'Lò Luyện Quỷ', tier: 5 },
        { id: 'dungeons_arise:keep_kayra', name: 'Lâu Đài Kayra', tier: 5 }
    ];

    function loadUsedSet(server) {
        let used = {};
        let pData = server.persistentData;
        if (pData.contains(USED_KEY)) {
            let list = pData.getList(USED_KEY, 8); // 8 = StringTag
            for (let i = 0; i < list.size(); i++) {
                used[String(list.getString(i))] = true;
            }
        }
        return used;
    }

    function saveUsedCoord(server, coordKey) {
        let pData = server.persistentData;
        let list = pData.contains(USED_KEY) ? pData.getList(USED_KEY, 8) : new ListTag();
        list.add(StringTag.valueOf(coordKey));
        pData.put(USED_KEY, list);
    }

    function findStructureAt(serverLevel, structId, centerPos) {
        let reg = serverLevel.registryAccess().registryOrThrow(Registries.STRUCTURE);
        let key = ResourceKey.create(Registries.STRUCTURE, new ResourceLocation(structId));
        let holderOpt = reg.getHolder(key);
        if (!holderOpt || holderOpt.isEmpty()) return null;

        let holderSet = HolderSet.direct(JavaList.of(holderOpt.get()));
        let pair = serverLevel.chunkSource.generator.findNearestMapStructure(
            serverLevel,
            holderSet,
            centerPos,
            SEARCH_RADIUS_CHUNKS,
            false
        );
        if (!pair) return null;
        return pair.getFirst();
    }

    function buildBoundScroll(entry, x, z) {
        let tierColor = entry.tier === 5 ? '§d' : '§6';
        let bound = Item.of('kubejs:tier45_locator_scroll', 1);
        let tag = new CompoundTag();
        tag.putBoolean('locator_bound', true);
        tag.putString('locator_structure', entry.id);
        tag.putString('locator_name', entry.name);
        tag.putInt('locator_tier', entry.tier);
        tag.putInt('locator_x', x);
        tag.putInt('locator_z', z);

        let display = new CompoundTag();
        display.putString('Name', JSON.stringify({
            text: `Cuộn Dẫn Đường: ${entry.name} (Bậc ${entry.tier})`,
            color: entry.tier === 5 ? 'light_purple' : 'gold',
            italic: false
        }));
        let lore = new ListTag();
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Bậc ${entry.tier} - ${entry.name}`,
            color: entry.tier === 5 ? 'light_purple' : 'gold',
            italic: false
        })));
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Tọa độ: X = ${x}, Z = ${z}`,
            color: 'aqua',
            italic: false
        })));
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Chuột phải để xem lại vị trí & khoảng cách`,
            color: 'gray',
            italic: true
        })));
        display.put('Lore', lore);
        tag.put('display', display);

        bound.setNbt(tag);
        return bound;
    }

    function tellLocation(player, entryName, tier, x, z) {
        let bp = player.blockPosition();
        let dx = x - bp.getX();
        let dz = z - bp.getZ();
        let dist = Math.round(Math.sqrt(dx * dx + dz * dz));
        let tierColor = tier === 5 ? '§d' : '§6';
        player.tell(Text.of(
            `§e[Cuộn Dẫn Đường] ${tierColor}§l[Bậc ${tier}] ${entryName}§r §7| §bX: ${x}§7, §bZ: ${z} §7(cách §f${dist}§7 block)`
        ));
    }

    ItemEvents.rightClicked('kubejs:tier45_locator_scroll', event => {
        if (event.level.clientSide) return;
        if (event.hand != 'MAIN_HAND') return;
        let player = event.player;
        let item = event.item;
        let server = event.server || event.level.server;
        if (!player || !item || !server) return;

        // Already-bound scroll: re-display saved location without re-rolling
        let nbt = item.nbt;
        if (nbt && nbt.getBoolean('locator_bound')) {
            tellLocation(
                player,
                String(nbt.getString('locator_name')),
                nbt.getInt('locator_tier'),
                nbt.getInt('locator_x'),
                nbt.getInt('locator_z')
            );
            return;
        }

        // Must be used in Overworld
        let dim = String(event.level.dimension);
        if (dim !== 'minecraft:overworld') {
            player.tell(Text.of('§cCuộn Dẫn Đường chỉ sử dụng được tại Overworld!'));
            return;
        }

        let used = loadUsedSet(server);
        let foundEntry = null;
        let foundPos = null;
        let foundKey = null;

        let basePos = player.blockPosition();
        let baseX = Number(basePos.getX());
        let baseZ = Number(basePos.getZ());

        for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
            let entry = STRUCTURES_T45[Math.floor(Math.random() * STRUCTURES_T45.length)];
            let angle = Math.random() * 6.283185307179586;
            let dist = MIN_OFFSET_BLOCKS + Math.random() * (MAX_OFFSET_BLOCKS - MIN_OFFSET_BLOCKS);
            let cx = Math.floor(baseX + Math.cos(angle) * dist);
            let cz = Math.floor(baseZ + Math.sin(angle) * dist);
            let centerPos = new BlockPos(parseInt(cx, 10), 64, parseInt(cz, 10));

            try {
                let pos = findStructureAt(event.level, entry.id, centerPos);
                if (pos) {
                    let x = pos.getX();
                    let z = pos.getZ();
                    let coordKey = `${x}|${z}`;
                    if (!used[coordKey]) {
                        foundEntry = entry;
                        foundPos = pos;
                        foundKey = coordKey;
                        break;
                    }
                }
            } catch (err) {
                console.info('[Tier45Locator] Lookup error for ' + entry.id + ': ' + err);
            }
        }

        if (!foundEntry || !foundPos) {
            player.tell(Text.of('§cChưa tìm được công trình Bậc 4–5 mới ở gần đây, hãy thử lại hoặc di chuyển xa hơn!'));
            return;
        }

        let x = foundPos.getX();
        let z = foundPos.getZ();
        saveUsedCoord(server, foundKey);

        let boundScroll = buildBoundScroll(foundEntry, x, z);

        // Split 1 scroll from stack -> bound scroll (unique NBT prevents stacking)
        if (item.count <= 1) {
            player.setItemInHand(event.hand, boundScroll);
        } else {
            item.count = item.count - 1;
            player.give(boundScroll);
        }

        tellLocation(player, foundEntry.name, foundEntry.tier, x, z);
    });
})();
