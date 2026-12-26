// kubejs/server_scripts/devTool/dump_loot_tables.js
// -------------------------------------------------------------
// Lệnh DevTool: /dumploots
// Trích xuất TOÀN BỘ bảng Loot Table bằng Type-based Reflection trực tiếp từ RAM Server
// Không phụ thuộc vào Gson Serializer (miễn nhiễm lỗi ép kiểu từ mod như SimplySwords)
// Bóc tách chi tiết: Rolls, Item drops, Trọng số (Weight), Tỉ lệ rơi (% Chance)
// -------------------------------------------------------------

function getField(obj, fieldNames, typeCheck) {
    if (!obj) return null;
    let clazz = obj.getClass();
    while (clazz && clazz.getSuperclass() != null) {
        let fields = clazz.getDeclaredFields();
        for (let i = 0; i < fields.length; i++) {
            let f = fields[i];
            let name = f.getName();
            let matchesName = false;
            if (fieldNames && fieldNames.length > 0) {
                for (let n = 0; n < fieldNames.length; n++) {
                    if (name.equals(fieldNames[n])) {
                        matchesName = true;
                        break;
                    }
                }
            }
            if (matchesName || (typeCheck && typeCheck(f.getType()))) {
                try {
                    f.setAccessible(true);
                    return f.get(obj);
                } catch (e) { }
            }
        }
        clazz = clazz.getSuperclass();
    }
    return null;
}

function getLootPools(lootTable) {
    let pools = [];
    if (!lootTable) return pools;

    let res = getField(lootTable, ['f_79109_', 'pools'], type => {
        let typeName = String(type.getName());
        return (type.isArray() && type.getComponentType() && String(type.getComponentType().getSimpleName()).indexOf('LootPool') !== -1) ||
            typeName.indexOf('List') !== -1 || typeName.indexOf('Collection') !== -1;
    });

    if (res) {
        try {
            if (res.length !== undefined) {
                for (let i = 0; i < res.length; i++) {
                    if (res[i]) pools.push(res[i]);
                }
            } else if (res.iterator) {
                let iter = res.iterator();
                while (iter.hasNext()) {
                    let item = iter.next();
                    if (item) pools.push(item);
                }
            }
        } catch (err) {}
    }
    return pools;
}

function getPoolEntries(pool) {
    let entries = [];
    if (!pool) return entries;

    let res = getField(pool, ['f_79023_', 'entries'], type => {
        let typeName = String(type.getName());
        return (type.isArray() && type.getComponentType() && String(type.getComponentType().getSimpleName()).indexOf('LootPoolEntry') !== -1) ||
            typeName.indexOf('List') !== -1 || typeName.indexOf('Collection') !== -1;
    });

    if (res) {
        try {
            if (res.length !== undefined) {
                for (let i = 0; i < res.length; i++) {
                    if (res[i]) entries.push(res[i]);
                }
            } else if (res.iterator) {
                let iter = res.iterator();
                while (iter.hasNext()) {
                    let item = iter.next();
                    if (item) entries.push(item);
                }
            }
        } catch (err) {}
    }
    return entries;
}

function getNumberProviderString(np) {
    if (!np) return "1";
    try {
        let str = String(np.toString());
        // Lấy giá trị float nếu là ConstantValue
        let val = getField(np, ['f_165689_', 'value'], t => String(t.getSimpleName()) === 'float' || String(t.getSimpleName()) === 'Float');
        if (val !== null && val !== undefined) return String(Math.round(val * 100) / 100);

        // Lấy min - max nếu là UniformGenerator
        let minVal = getField(np, ['f_165780_', 'min'], null);
        let maxVal = getField(np, ['f_165781_', 'max'], null);
        if (minVal && maxVal) {
            return `${getNumberProviderString(minVal)}-${getNumberProviderString(maxVal)}`;
        }

        return str.replace(/net\.minecraft\.[a-zA-Z0-9_.]+/g, '').replace(/[@{}\[\]]/g, '').trim() || "1";
    } catch (e) {
        return "1";
    }
}

function getPoolRolls(pool) {
    let rolls = getField(pool, ['f_79028_', 'rolls'], type => String(type.getSimpleName()).indexOf('NumberProvider') !== -1);
    return getNumberProviderString(rolls);
}

function extractEntriesRecursive(entryList, outputArray) {
    if (!entryList || entryList.length === 0) return;
    let ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');

    for (let i = 0; i < entryList.length; i++) {
        let entry = entryList[i];
        if (!entry) continue;

        let simpleName = String(entry.getClass().getSimpleName());

        // 1. Nếu là LootItem (vật phẩm cụ thể)
        if (simpleName.indexOf('LootItem') !== -1) {
            let itemObj = getField(entry, ['f_79564_', 'item'], type => String(type.getSimpleName()) === 'Item');
            let weight = getField(entry, ['f_79677_', 'weight'], null) || 1;
            let quality = getField(entry, ['f_79678_', 'quality'], null) || 0;

            let itemId = 'unknown';
            if (itemObj) {
                let loc = ForgeRegistries.ITEMS.getKey(itemObj);
                if (loc) itemId = loc.toString();
            }

            // Kiểm tra số lượng (count) từ SetItemCountFunction nếu có
            let countStr = "1";
            let funcs = getField(entry, ['f_79679_', 'functions'], null);
            if (funcs && funcs.length) {
                for (let f = 0; f < funcs.length; f++) {
                    let fn = funcs[f];
                    if (fn && String(fn.getClass().getSimpleName()).indexOf('SetItemCount') !== -1) {
                        let cntNp = getField(fn, ['f_81057_', 'value'], null);
                        if (cntNp) countStr = getNumberProviderString(cntNp);
                    }
                }
            }

            outputArray.push({
                type: 'item',
                id: itemId,
                weight: Number(weight) || 1,
                quality: Number(quality) || 0,
                count: countStr
            });
        }
        // 2. Nếu là TagEntry (rơi theo Tag, ví dụ #minecraft:arrows)
        else if (simpleName.indexOf('TagEntry') !== -1) {
            let tagKey = getField(entry, ['f_79821_', 'tag'], null);
            let weight = getField(entry, ['f_79677_', 'weight'], null) || 1;
            let tagStr = 'tag:unknown';
            if (tagKey && tagKey.location) {
                tagStr = '#' + tagKey.location().toString();
            }

            outputArray.push({
                type: 'tag',
                id: tagStr,
                weight: Number(weight) || 1,
                quality: 0,
                count: "1"
            });
        }
        // 3. Nếu là LootTableReference (bảng loot lồng nhau)
        else if (simpleName.indexOf('LootTableReference') !== -1) {
            let subTableLoc = getField(entry, ['f_79754_', 'name'], null);
            let weight = getField(entry, ['f_79677_', 'weight'], null) || 1;
            let subId = subTableLoc ? subTableLoc.toString() : 'unknown';

            outputArray.push({
                type: 'loot_table',
                id: subId,
                weight: Number(weight) || 1,
                quality: 0,
                count: "1"
            });
        }
        // 4. Nếu là CompositeEntry (Alternatives, Group, Sequence) -> Đào tiếp vào children
        else {
            let children = getField(entry, ['f_79621_', 'children'], null);
            if (children && children.length) {
                let childArr = [];
                for (let c = 0; c < children.length; c++) {
                    if (children[c]) childArr.push(children[c]);
                }
                extractEntriesRecursive(childArr, outputArray);
            }
        }
    }
}

function dumpAllLootTables(server, source) {
    console.info("==========================================================");
    console.info("📦 [DevTool] BẮT ĐẦU QUÉT CHI TIẾT LOOT TABLES TRỰC TIẾP TỪ RAM...");
    console.info("==========================================================");

    try {
        let LootDataType = Java.loadClass('net.minecraft.world.level.storage.loot.LootDataType');
        let keys = server.lootData.getKeys(LootDataType.TABLE);

        let allTables = [];
        let tablesByNamespace = {};
        let totalCount = 0;
        let totalItemsFound = 0;

        keys.forEach(key => {
            try {
                let idStr = key.toString();
                let parts = idStr.split(':');
                let namespace = parts[0];
                let path = parts[1] || '';

                // Phân loại danh mục
                let category = 'other';
                if (path.startsWith('entities/')) category = 'entities';
                else if (path.startsWith('chests/')) category = 'chests';
                else if (path.startsWith('blocks/')) category = 'blocks';
                else if (path.startsWith('gameplay/')) category = 'gameplay';
                else if (path.startsWith('archaeology/')) category = 'archaeology';
                else if (path.startsWith('spawners/')) category = 'spawners';

                let lootTable = server.lootData.getLootTable(key);
                let rawPools = getLootPools(lootTable);

                let parsedPools = [];
                let distinctItemIds = [];
                let distinctSubTables = [];

                for (let pIdx = 0; pIdx < rawPools.length; pIdx++) {
                    let pool = rawPools[pIdx];
                    let rollsStr = getPoolRolls(pool);
                    let rawEntries = getPoolEntries(pool);
                    let parsedEntries = [];

                    extractEntriesRecursive(rawEntries, parsedEntries);

                    // Tính tổng weight của pool để suy ra % tỉ lệ rơi
                    let totalWeight = 0;
                    for (let e = 0; e < parsedEntries.length; e++) {
                        totalWeight += (parsedEntries[e].weight || 1);
                    }

                    // Tính xác suất % cho từng entry
                    for (let e = 0; e < parsedEntries.length; e++) {
                        let itemEntry = parsedEntries[e];
                        let chance = totalWeight > 0 ? (itemEntry.weight / totalWeight) * 100 : 0;
                        itemEntry.chance_percent = Math.round(chance * 10) / 10;

                        if (itemEntry.type === 'item' && distinctItemIds.indexOf(itemEntry.id) === -1) {
                            distinctItemIds.push(itemEntry.id);
                        } else if (itemEntry.type === 'loot_table' && distinctSubTables.indexOf(itemEntry.id) === -1) {
                            distinctSubTables.push(itemEntry.id);
                        }
                    }

                    parsedPools.push({
                        pool_index: pIdx + 1,
                        rolls: rollsStr,
                        total_weight: totalWeight,
                        entries: parsedEntries
                    });
                }

                totalItemsFound += distinctItemIds.length;

                let tableEntry = {
                    id: idStr,
                    namespace: namespace,
                    path: path,
                    category: category,
                    pools_count: parsedPools.length,
                    items_count: distinctItemIds.length,
                    items: distinctItemIds,
                    sub_tables: distinctSubTables,
                    pools: parsedPools
                };

                if (!tablesByNamespace[namespace]) {
                    tablesByNamespace[namespace] = [];
                }
                tablesByNamespace[namespace].push(tableEntry);
                allTables.push(tableEntry);
                totalCount++;
            } catch (tableErr) {
                console.warn(`[DevTool] Bỏ qua lỗi khi phân tích loot table ${key}: ${tableErr}`);
            }
        });

        // Sắp xếp ID theo thứ tự alphabet
        allTables.sort((a, b) => a.id.localeCompare(b.id));

        let modNamespaces = Object.keys(tablesByNamespace).sort();
        modNamespaces.forEach(ns => {
            tablesByNamespace[ns].sort((a, b) => a.id.localeCompare(b.id));
        });

        // Xuất file JSON chi tiết đầy đủ
        let outputJson = {
            dump_timestamp: new Date().toISOString(),
            total_loot_tables: totalCount,
            total_namespaces: modNamespaces.length,
            total_distinct_items_referenced: totalItemsFound,
            namespaces: modNamespaces,
            tables_by_namespace: tablesByNamespace,
            all_tables: allTables
        };

        JsonIO.write('nhap/all_loot_tables.json', outputJson);
        console.info(`[DevTool] ✅ ĐÃ XUẤT THÀNH CÔNG ${totalCount} BẢNG LOOT (${totalItemsFound} items) VÀO nhap/all_loot_tables.json!`);

        if (source) {
            source.sendSuccess(Component.green(`✅ [DevTool] Đã bóc tách thành công ${totalCount} bảng Loot của ${modNamespaces.length} Mod!`), false);
            source.sendSuccess(Component.yellow(`📊 Đã ghi nhận các item rơi, số lần roll và tỉ lệ % vào nhap/all_loot_tables.json`), false);
        }
    } catch (err) {
        console.error(`[DevTool] Lỗi nghiêm trọng khi quét loot tables: ${err}`);
        if (source) {
            source.sendFailure(Component.red(`❌ [DevTool] Lỗi khi quét loot tables: ${err}`));
        }
    }
}

// Đăng ký lệnh duy nhất /dumploots
ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal('dumploots')
            .requires(source => source.hasPermission(2))
            .executes(ctx => {
                let server = ctx.source.server;
                dumpAllLootTables(server, ctx.source);
                return 1;
            })
    );
});
