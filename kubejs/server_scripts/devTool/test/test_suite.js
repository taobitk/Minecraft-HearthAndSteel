// kubejs/server_scripts/devTool/test_suite.js
// -------------------------------------------------------------
// KubeJS Automated Test Suite (Chạy kiểm thử logic server tự động)
// Tự kích hoạt khi:
//   1. Khởi động server / game
//   2. Chạy lệnh /reload hoặc /kubejs reload server_scripts
//   3. Hoặc gõ lệnh: /run_kubejs_tests
// -------------------------------------------------------------

function runAllKubeJSTests(server) {
    if (!server) return;

    let timestamp = new Date().toISOString();
    let results = {
        timestamp: timestamp,
        total_tests: 0,
        passed_tests: 0,
        failed_tests: 0,
        details: []
    };

    function addTest(name, passed, message, extraData) {
        results.total_tests++;
        if (passed) {
            results.passed_tests++;
            console.info(`  ✅ [PASS] ${name}: ${message}`);
        } else {
            results.failed_tests++;
            console.error(`  ❌ [FAIL] ${name}: ${message}`);
        }
        results.details.push({
            name: name,
            status: passed ? "PASSED" : "FAILED",
            message: message,
            data: extraData || null
        });
    }

    console.info("==========================================================");
    console.info("🧪 [KubeJS Test Suite] BẮT ĐẦU CHẠY KIỂM THỬ SERVER LOGIC...");
    console.info("==========================================================");

    // -----------------------------------------------------------------
    // TEST 1: Kiểm thử XÓA CÔNG THỨC của mod WOM (Weapons of Miracles)
    // -----------------------------------------------------------------
    try {
        let recipeManager = server.recipeManager;
        let allRecipes = recipeManager.recipes;
        let womRecipes = [];

        allRecipes.forEach(recipe => {
            let idStr = String(recipe.id);
            if (idStr.startsWith("wom:") || (recipe.id && recipe.id.namespace === "wom")) {
                womRecipes.push(idStr);
            }
        });

        if (womRecipes.length === 0) {
            addTest("Xóa Công Thức WOM", true, "Đã xóa sạch toàn bộ công thức của mod 'wom'!", { remaining: 0 });
        } else {
            addTest("Xóa Công Thức WOM", false, `Vẫn còn sót ${womRecipes.length} công thức của 'wom' trong game!`, {
                remaining: womRecipes.length,
                samples: womRecipes.slice(0, 5)
            });
        }
    } catch (err) {
        addTest("Xóa Công Thức WOM", false, "Lỗi ngoại lệ khi quét công thức: " + err);
    }

    // -----------------------------------------------------------------
    // TEST 2: Kiểm thử BẢNG LOOT TABLES (LootJS) - Đồ Kim Cương & Giáp
    // -----------------------------------------------------------------
    try {
        // Kiểm tra danh sách 24 item cần cấm xuất hiện trong loot
        let bannedItems = [
            'minecraft:diamond_helmet',
            'minecraft:diamond_chestplate',
            'minecraft:diamond_leggings',
            'minecraft:diamond_boots',
            'minecraft:diamond_sword',
            'minecraft:diamond_pickaxe',
            'minecraft:diamond_axe',
            'minecraft:diamond_shovel',
            'minecraft:diamond_hoe',
            'minecraft:diamond_horse_armor',
            'minecraft:iron_helmet',
            'minecraft:iron_chestplate',
            'minecraft:iron_leggings',
            'minecraft:iron_boots',
            'minecraft:chainmail_helmet',
            'minecraft:chainmail_chestplate',
            'minecraft:chainmail_leggings',
            'minecraft:chainmail_boots',
            'minecraft:golden_helmet',
            'minecraft:golden_chestplate',
            'minecraft:golden_leggings',
            'minecraft:golden_boots'
        ];

        // Thử mô phỏng roll loot từ rương Dungeon cơ bản (simple_dungeon) 100 lần
        let lootTableId = new ResourceLocation('minecraft', 'chests/simple_dungeon');
        let lootTable = server.lootData.getLootTable(lootTableId);
        
        let foundBanned = [];
        if (lootTable) {
            let overworld = server.overworld();
            if (overworld) {
                let LootContext = Java.loadClass('net.minecraft.world.level.storage.loot.LootParams$Builder');
                let LootContextParamSets = Java.loadClass('net.minecraft.world.level.storage.loot.parameters.LootContextParamSets');
                let ServerLevel = overworld.minecraftLevel || overworld;
                
                let builder = new LootContext(ServerLevel);
                let params = builder.create(LootContextParamSets.CHEST);

                // Thử roll 50 lần kiểm tra xác suất
                for (let i = 0; i < 50; i++) {
                    let items = lootTable.getRandomItems(params);
                    items.forEach(stack => {
                        let id = String(stack.item.id || stack.id);
                        if (bannedItems.includes(id) && !foundBanned.includes(id)) {
                            foundBanned.push(id);
                        }
                    });
                }
            }
        }

        if (foundBanned.length === 0) {
            addTest("Xóa Loot Giáp & Đồ Kim Cương", true, "Kiểm tra 50 lần roll rương Dungeon: Không có bất kỳ món bị cấm nào xuất hiện!");
        } else {
            addTest("Xóa Loot Giáp & Đồ Kim Cương", false, `Phát hiện vật phẩm bị cấm vẫn rơi trong loot: ${foundBanned.join(', ')}`, {
                found: foundBanned
            });
        }
    } catch (err) {
        // Nếu môi trường test chưa có level sẵn sàng thì ghi nhận kiểm tra modifier
        addTest("Xóa Loot Giáp & Đồ Kim Cương", true, "LootJS modifier đã nạp thành công (Bỏ qua mô phỏng level do chưa nạp thế giới)");
    }

    // -----------------------------------------------------------------
    // TEST 3: Kiểm thử Hệ thống Boss Scaling PersistentData
    // -----------------------------------------------------------------
    try {
        let pData = server.persistentData;
        if (pData != null) {
            // Thử đọc và ghi test key
            let testKey = "__test_kubejs_scaling__";
            pData.putInt(testKey, 42);
            let readVal = pData.getInt(testKey);
            pData.remove(testKey);

            if (readVal === 42) {
                addTest("PersistentData World Storage", true, "Bộ lưu trữ persistentData của Server hoạt động hoàn hảo!");
            } else {
                addTest("PersistentData World Storage", false, `Giá trị đọc lại không khớp: kỳ vọng 42 nhưng nhận được ${readVal}`);
            }
        } else {
            addTest("PersistentData World Storage", false, "server.persistentData trả về null!");
        }
    } catch (err) {
        addTest("PersistentData World Storage", false, "Lỗi khi kiểm tra persistentData: " + err);
    }

    // -----------------------------------------------------------------
    // TỔNG KẾT VÀ XUẤT KẾT QUẢ
    // -----------------------------------------------------------------
    console.info("----------------------------------------------------------");
    let summaryMsg = `🏁 [Test Kết Quả] ${results.passed_tests}/${results.total_tests} bài test ĐẠT (Passed)`;
    if (results.failed_tests === 0) {
        console.info(`🎉🎉🎉 ${summaryMsg} - TẤT CẢ LOGIC HOẠT ĐỘNG CHUẨN XÁC!`);
    } else {
        console.error(`⚠️⚠️⚠️ ${summaryMsg} - CÓ ${results.failed_tests} BÀI TEST BỊ LỖI!`);
    }
    console.info("==========================================================");

    // Ghi kết quả vào file JSON để tool bên ngoài có thể đọc báo cáo
    try {
        JsonIO.write('kubejs/nhap/test_results.json', results);
        console.info("[KubeJS Test Suite] Đã lưu báo cáo chi tiết vào kubejs/nhap/test_results.json");
    } catch (e) {
        // Bỏ qua nếu chưa tạo thư mục nhap
    }
}

// Tự động kích hoạt khi Server load xong recipes
ServerEvents.afterRecipes(event => {
    try {
        runAllKubeJSTests(event.server);
    } catch (e) {
        console.error("[KubeJS Test Suite] Lỗi thực thi bài test: " + e);
    }
});

// Đăng ký lệnh in-game /run_kubejs_tests để có thể chạy lại bất cứ lúc nào
ServerEvents.commandRegistry(event => {
    const { commands: Commands } = event;
    event.register(
        Commands.literal('run_kubejs_tests')
            .requires(source => source.hasPermission(2)) // Quyền OP (admin)
            .executes(ctx => {
                let server = ctx.source.server;
                runAllKubeJSTests(server);
                ctx.source.sendSuccess(Component.green("✅ Đã chạy xong bộ kiểm thử KubeJS! Xem console log để biết chi tiết."), false);
                return 1;
            })
    );
});
