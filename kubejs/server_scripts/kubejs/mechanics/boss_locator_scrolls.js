// server_scripts/kubejs/mechanics/boss_locator_scrolls.js
// Right-click handlers for:
//   - kubejs:epic_boss_locator_scroll (8 epic_mobs + 2 essence boss structures)
//   - kubejs:legend_boss_locator_scroll (9 efnbossesvjakr boss structures)
// Reuses non-repeating (X, Z) tracking in server.persistentData.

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

    const SEARCH_RADIUS_CHUNKS = 200;
    const MIN_OFFSET_BLOCKS = 900;
    const MAX_OFFSET_BLOCKS = 5200;
    const MAX_ATTEMPTS = 14;

    const EPIC_STRUCTURES = [
        { id: 'epic_mobs:arena', name: 'Đấu Trường Arena' },
        { id: 'epic_mobs:bronzer_arena', name: 'Đấu Trường Bronzer' },
        { id: 'epic_mobs:infernal_arena', name: 'Đấu Trường Infernal' },
        { id: 'epic_mobs:emerald_fortress', name: 'Pháo Đài Lục Bảo' },
        { id: 'epic_mobs:frost_tower', name: 'Tháp Băng' },
        { id: 'epic_mobs:frostminicastle', name: 'Lâu Đài Băng' },
        { id: 'epic_mobs:pendragon_base', name: 'Căn Cứ Pendragon' },
        { id: 'epic_mobs:tech_warehouse', name: 'Kho Công Nghệ' },
        { id: 'essence:fortress_of_withered', name: 'Pháo Đài Khô Héo' },
        { id: 'essence:temple_of_enlightenment', name: 'Đền Giác Ngộ' }
    ];

    const LEGEND_STRUCTURES = [
        { id: 'efnbossesvjakr:vergildeviltower', name: 'Tháp Quỷ Vergil' },
        { id: 'efnbossesvjakr:sekiroashinacastlestructure', name: 'Lâu Đài Ashina (Sekiro)' },
        { id: 'efnbossesvjakr:jetstreamsamstructure', name: 'Pháo Đài Jetstream Sam' },
        { id: 'efnbossesvjakr:peakolympusarena', name: 'Đỉnh Olympus (Kratos)' },
        { id: 'efnbossesvjakr:raiden_deatharena', name: 'Đấu Trường Raiden' },
        { id: 'efnbossesvjakr:soulsoftheabyssfallinruin', name: 'Di Tích Vực Thẳm' },
        { id: 'efnbossesvjakr:sung_srank_dungoen', name: 'Hầm Ngục Hạng S' },
        { id: 'efnbossesvjakr:theknave_scattered_ruins', name: 'Di Tích The Knave' },
        { id: 'efnbossesvjakr:ruinedvangaurdportals', name: 'Cổng Vanguard Đổ Nát' }
    ];

    function loadUsedSet(server, usedKey) {
        let used = {};
        let pData = server.persistentData;
        if (pData.contains(usedKey)) {
            let list = pData.getList(usedKey, 8);
            for (let i = 0; i < list.size(); i++) {
                used[String(list.getString(i))] = true;
            }
        }
        return used;
    }

    function saveUsedCoord(server, usedKey, coordKey) {
        let pData = server.persistentData;
        let list = pData.contains(usedKey) ? pData.getList(usedKey, 8) : new ListTag();
        list.add(StringTag.valueOf(coordKey));
        pData.put(usedKey, list);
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

    global.findBossStructureNear = findStructureAt;
    global.EPIC_BOSS_STRUCTURES = EPIC_STRUCTURES;
    global.LEGEND_BOSS_STRUCTURES = LEGEND_STRUCTURES;

    function buildBoundScroll(itemId, label, colorName, entry, x, z) {
        let bound = Item.of(itemId, 1);
        let tag = new CompoundTag();
        tag.putBoolean('locator_bound', true);
        tag.putString('locator_structure', entry.id);
        tag.putString('locator_name', entry.name);
        tag.putInt('locator_x', x);
        tag.putInt('locator_z', z);

        let display = new CompoundTag();
        display.putString('Name', JSON.stringify({
            text: `${label}: ${entry.name}`,
            color: colorName,
            italic: false
        }));
        let lore = new ListTag();
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Công trình Boss - ${entry.name}`,
            color: colorName,
            italic: false
        })));
        lore.add(StringTag.valueOf(JSON.stringify({
            text: `Tọa độ: X = ${x}, Z = ${z}`,
            color: 'aqua',
            italic: false
        })));
        lore.add(StringTag.valueOf(JSON.stringify({
            text: 'Chuột phải để xem lại vị trí & khoảng cách',
            color: 'gray',
            italic: true
        })));
        display.put('Lore', lore);
        tag.put('display', display);

        bound.setNbt(tag);
        return bound;
    }

    function tellLocation(player, label, colorCode, entryName, x, z) {
        let bp = player.blockPosition();
        let dx = x - bp.getX();
        let dz = z - bp.getZ();
        let dist = Math.round(Math.sqrt(dx * dx + dz * dz));
        player.tell(Text.of(
            `${colorCode}[${label}] §l${entryName}§r §7| §bX: ${x}§7, §bZ: ${z} §7(cách §f${dist}§7 block)`
        ));
    }

    function registerLocator(itemId, usedKey, structures, label, colorCode, colorName) {
        ItemEvents.rightClicked(itemId, event => {
            if (event.level.clientSide) return;
            if (event.hand != 'MAIN_HAND') return;
            let player = event.player;
            let item = event.item;
            let server = event.server || event.level.server;
            if (!player || !item || !server) return;

            let nbt = item.nbt;
            if (nbt && nbt.getBoolean('locator_bound')) {
                tellLocation(
                    player,
                    label,
                    colorCode,
                    String(nbt.getString('locator_name')),
                    nbt.getInt('locator_x'),
                    nbt.getInt('locator_z')
                );
                return;
            }

            if (String(event.level.dimension) !== 'minecraft:overworld') {
                player.tell(Text.of(`§c${label} chỉ sử dụng được tại Overworld!`));
                return;
            }

            let used = loadUsedSet(server, usedKey);
            let foundEntry = null;
            let foundPos = null;
            let foundKey = null;

            let basePos = player.blockPosition();
            let baseX = Number(basePos.getX());
            let baseZ = Number(basePos.getZ());

            for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
                let entry = structures[Math.floor(Math.random() * structures.length)];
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
                    console.info('[BossLocator] Lookup error for ' + entry.id + ': ' + err);
                }
            }

            if (!foundEntry || !foundPos) {
                player.tell(Text.of(`§cChưa tìm được công trình Boss mới ở gần đây, hãy thử lại hoặc di chuyển xa hơn!`));
                return;
            }

            let x = foundPos.getX();
            let z = foundPos.getZ();
            saveUsedCoord(server, usedKey, foundKey);

            let boundScroll = buildBoundScroll(itemId, label, colorName, foundEntry, x, z);
            if (item.count <= 1) {
                player.setItemInHand(event.hand, boundScroll);
            } else {
                item.count = item.count - 1;
                player.give(boundScroll);
            }

            tellLocation(player, label, colorCode, foundEntry.name, x, z);
        });
    }

    registerLocator(
        'kubejs:epic_boss_locator_scroll',
        'epic_boss_locator_used_coords',
        EPIC_STRUCTURES,
        'Boss Sử Thi',
        '§6',
        'gold'
    );

    registerLocator(
        'kubejs:legend_boss_locator_scroll',
        'legend_boss_locator_used_coords',
        LEGEND_STRUCTURES,
        'Boss Huyền Thoại',
        '§d',
        'light_purple'
    );
})();
