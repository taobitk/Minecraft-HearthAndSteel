// server_scripts/kubejs/mechanics/fishing_biome_locator.js
// Right-click handler for kubejs:fishing_biome_locator:
//   - Unused scroll: reads NBT `biome_group` (freshwater | arid | arctic | saltwater | jungle | swamp | mushroom),
//     or defaults to 'arid', locates the nearest matching Overworld biome via ServerLevel.findClosestBiome3d,
//     writes coordinates into Name/Lore, and prints exact (X, Y, Z) + distance in chat.
//   - Already-bound scroll: re-displays the stored coordinates without re-searching.

(function () {
    const CompoundTag = Java.loadClass('net.minecraft.nbt.CompoundTag');
    const ListTag = Java.loadClass('net.minecraft.nbt.ListTag');
    const StringTag = Java.loadClass('net.minecraft.nbt.StringTag');
    const Predicate = Java.loadClass('java.util.function.Predicate');
    const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
    const ResourceKey = Java.loadClass('net.minecraft.resources.ResourceKey');
    const Registries = Java.loadClass('net.minecraft.core.registries.Registries');
    const HolderSet = Java.loadClass('net.minecraft.core.HolderSet');
    const JavaList = Java.loadClass('java.util.List');

    const PIER_STRUCTURE_ID = 'kubejs:fishing_pier';

    const BIOME_GROUPS = {
        pier: {
            label: 'Bến Cá (Lão Ngư Ông)',
            hint: 'Cầu gỗ & nhà mini cạnh sông/biển',
            structureId: PIER_STRUCTURE_ID,
            ids: []
        },
        freshwater: {
            label: 'Nước Ngọt (Freshwater)',
            hint: 'Sông / Đồng bằng / Rừng',
            ids: ['minecraft:river', 'minecraft:plains', 'minecraft:forest', 'minecraft:birch_forest']
        },
        arid: {
            label: 'Sa Mạc / Badlands (Arid)',
            hint: 'Sa mạc hoặc Badlands có hồ nước',
            ids: ['minecraft:desert', 'minecraft:badlands', 'minecraft:eroded_badlands', 'minecraft:wooded_badlands']
        },
        arctic: {
            label: 'Biển Lạnh / Băng Giá (Arctic)',
            hint: 'Biển băng, sông băng hoặc tuyết',
            ids: ['minecraft:frozen_ocean', 'minecraft:deep_frozen_ocean', 'minecraft:cold_ocean', 'minecraft:deep_cold_ocean', 'minecraft:frozen_river', 'minecraft:snowy_taiga']
        },
        saltwater: {
            label: 'Biển Thường (Saltwater)',
            hint: 'Đại dương hoặc biển ấm',
            ids: ['minecraft:ocean', 'minecraft:deep_ocean', 'minecraft:lukewarm_ocean', 'minecraft:warm_ocean']
        },
        jungle: {
            label: 'Rừng Rậm (Jungle)',
            hint: 'Jungle hoặc Bamboo Jungle có sông/hồ',
            ids: ['minecraft:jungle', 'minecraft:bamboo_jungle', 'minecraft:sparse_jungle']
        },
        swamp: {
            label: 'Đầm Lầy (Swamp)',
            hint: 'Swamp hoặc Mangrove Swamp',
            ids: ['minecraft:swamp', 'minecraft:mangrove_swamp']
        },
        mushroom: {
            label: 'Đảo Nấm (Mushroom Fields)',
            hint: 'Đảo nấm hiếm giữa đại dương',
            ids: ['minecraft:mushroom_fields']
        }
    };

    function matchesGroup(holder, groupIds) {
        if (!holder) return false;
        let keyOpt = holder.unwrapKey();
        if (!keyOpt || keyOpt.isEmpty()) return false;
        let id = String(keyOpt.get().location());
        for (let i = 0; i < groupIds.length; i++) {
            if (groupIds[i] === id) return true;
        }
        return false;
    }

    function buildBoundLocator(groupKey, group, biomeId, x, y, z) {
        let bound = Item.of('kubejs:fishing_biome_locator', 1);
        let tag = new CompoundTag();
        tag.putBoolean('locator_bound', true);
        tag.putString('biome_group', groupKey);
        tag.putString('locator_biome', biomeId);
        tag.putInt('locator_x', x);
        tag.putInt('locator_y', y);
        tag.putInt('locator_z', z);

        let display = new CompoundTag();
        display.putString('Name', JSON.stringify({
            text: 'Hải Đồ: ' + group.label,
            color: 'aqua',
            italic: false
        }));

        let lore = new ListTag();
        lore.add(StringTag.valueOf(JSON.stringify({
            text: 'Tọa độ: X=' + x + ' | Y=' + y + ' | Z=' + z,
            color: 'green',
            italic: false
        })));
        lore.add(StringTag.valueOf(JSON.stringify({
            text: 'Biome: ' + biomeId,
            color: 'gray',
            italic: false
        })));
        lore.add(StringTag.valueOf(JSON.stringify({
            text: 'Chuột phải để xem lại tọa độ.',
            color: 'yellow',
            italic: true
        })));
        display.put('Lore', lore);
        tag.put('display', display);

        bound.setNbt(tag);
        return bound;
    }

    function findNearestBiome(serverLevel, centerPos, groupIds) {
        let pred = new Predicate({
            test: holder => matchesGroup(holder, groupIds)
        });
        let pair = serverLevel.findClosestBiome3d(pred, centerPos, 6400, 32, 64);
        if (!pair) return null;
        let pos = pair.getFirst();
        let holder = pair.getSecond();
        let biomeId = 'unknown';
        try {
            let keyOpt = holder.unwrapKey();
            if (keyOpt && !keyOpt.isEmpty()) biomeId = String(keyOpt.get().location());
        } catch (e) {}
        return { x: pos.getX(), y: pos.getY(), z: pos.getZ(), biomeId: biomeId };
    }

    function findNearestStructure(serverLevel, centerPos, structId) {
        let reg = serverLevel.registryAccess().registryOrThrow(Registries.STRUCTURE);
        let key = ResourceKey.create(Registries.STRUCTURE, new ResourceLocation(structId));
        let holderOpt = reg.getHolder(key);
        if (!holderOpt || holderOpt.isEmpty()) return null;
        let holderSet = HolderSet.direct(JavaList.of(holderOpt.get()));
        let pair = serverLevel.chunkSource.generator.findNearestMapStructure(
            serverLevel,
            holderSet,
            centerPos,
            150,
            false
        );
        if (!pair) return null;
        let pos = pair.getFirst();
        return { x: pos.getX(), y: pos.getY(), z: pos.getZ(), biomeId: structId };
    }

    global.testFindFishingBiome = (serverLevel, centerPos, groupKey) => {
        let group = BIOME_GROUPS[groupKey];
        if (!group) return null;
        if (group.structureId) return findNearestStructure(serverLevel, centerPos, group.structureId);
        return findNearestBiome(serverLevel, centerPos, group.ids);
    };

    ItemEvents.rightClicked('kubejs:fishing_biome_locator', event => {
        if (event.hand != 'MAIN_HAND') return;
        let player = event.player;
        let serverLevel = event.level;
        let item = event.item;
        let nbt = item.nbt;

        // Re-display coordinates if already bound
        if (nbt && nbt.getBoolean('locator_bound')) {
            let gk = String(nbt.getString('biome_group') || 'arid');
            let group = BIOME_GROUPS[gk] || BIOME_GROUPS.arid;
            let x = nbt.getInt('locator_x');
            let y = nbt.getInt('locator_y');
            let z = nbt.getInt('locator_z');
            let biomeId = String(nbt.getString('locator_biome'));
            player.tell(Text.of('§b[Hải Đồ Câu Cá] §f' + group.label + ' §7(' + biomeId + ')'));
            player.tell(Text.of('§a» Tọa độ: §eX=' + x + '  Y=' + y + '  Z=' + z));
            player.playSound('minecraft:item.book.page_turn', 1.0, 1.1);
            player.addItemCooldown('kubejs:fishing_biome_locator', 15);
            return;
        }

        if (String(serverLevel.dimension) !== 'minecraft:overworld') {
            player.tell(Text.of('§c[Hải Đồ Câu Cá] Chỉ sử dụng được ở Overworld!'));
            player.playSound('minecraft:block.note_block.bass', 1.0, 0.7);
            return;
        }

        let groupKey = (nbt && nbt.contains('biome_group')) ? String(nbt.getString('biome_group')) : 'pier';
        if (!BIOME_GROUPS[groupKey]) groupKey = 'pier';
        let group = BIOME_GROUPS[groupKey];

        let found = group.structureId
            ? findNearestStructure(serverLevel, player.blockPosition(), group.structureId)
            : findNearestBiome(serverLevel, player.blockPosition(), group.ids);
        if (!found) {
            player.tell(Text.of('§c[Hải Đồ Câu Cá] Không tìm thấy ' + group.label + ' trong bán kính 6400 block!'));
            return;
        }

        let dx = found.x - player.blockPosition().getX();
        let dz = found.z - player.blockPosition().getZ();
        let dist = Math.round(Math.sqrt(dx * dx + dz * dz));

        item.count--;
        let bound = buildBoundLocator(groupKey, group, found.biomeId, found.x, found.y, found.z);
        player.give(bound);
        player.addItemCooldown('kubejs:fishing_biome_locator', 20);
        player.playSound('minecraft:ui.cartography_table.take_result', 1.0, 1.0);

        player.tell(Text.of('§3══════════════════════════════════════════════'));
        player.tell(Text.of('§b🧭 [Hải Đồ Câu Cá] §aĐã định vị: §f' + group.label));
        player.tell(Text.of('   §7Biome: §f' + found.biomeId + ' §7(' + group.hint + ')'));
        player.tell(Text.of('   §a» Tọa độ: §eX=' + found.x + '  Y=' + found.y + '  Z=' + found.z + ' §7(~' + dist + ' block)'));
        player.tell(Text.of('§3══════════════════════════════════════════════'));
    });
})();
