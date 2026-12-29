# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

## 2026-12-29 11:47 — Vá lỗi mở cửa xuyên vách đá (`AUDIT_ALIGNED_DOOR_BEHIND_STONE`)

**Antigravity.** *(Chưa commit/push — `minecraft/mods/combat_ai_mod-1.0.0.jar`, `codex-antigravity/README.md` và repo nguồn `D:/project/minecraftCustomMod/combat_ai_mod` đang modified cục bộ.)*

- `D:/project/minecraftCustomMod/combat_ai_mod/.../SquadPathing.java`: thêm `canReachDoorWithoutWall(mob, level, doorBase)` bắn tia `ClipContext.Block.COLLIDER` từ `(x, y + 1.0, z)` tới tâm cửa trước khi nhánh probe `1–2` block trong `findAheadDoor` chấp nhận cửa (chỉ cho qua khi `MISS` hoặc chạm chính block cửa trên/dưới).
- Build Gradle `BUILD SUCCESSFUL in 20s`, deploy JAR SHA-256 `9ea59d8834b68f621ee3a38af369ea49a9b952eadd5bae3c71fe3a4bc347ff34` trùng giữa instance và hai server test.
- Kết quả Forge headless:
  - 4 ca hồi quy cửa/kính (`DOUBLE_DOOR_SLOPE_SOLO/EIGHT`, `DOOR_BEHIND_UNRELATED_WALL`, `GLASS_SEALED_MELEE`): **`8 runs, {'PASS': 20, 'FAIL': 0, 'OBSERVED': 0, 'ERROR': 0}`** ([results.json](../e2e_test/reports/squad-pathing-20261229-114231-140680/results.json)).
  - 2 ca audit cửa xuyên vách (`AUDIT_ALIGNED_DOOR_BEHIND_STONE` & `AUDIT_ALIGNED_DOOR_WITH_GAP`, chạy tạm không sửa `squad_pathing_cases.js`): **`4 runs, {'PASS': 10, 'FAIL': 0, 'OBSERVED': 0, 'ERROR': 0}`** ([results.json](../e2e_test/reports/squad-pathing-audit-20261229-114528-397732/results.json)). Cửa sau vách đá giữ đóng cả 2 lượt, cửa qua khe hở mở & đánh trúng cả 2 lượt.
- Chưa chạy lại 8 ca không liên quan cửa (`OPEN_CONTROL`, `GRASS_SNOW_SLAB`, `SHORT_LOS_LONG_DETOUR`, `LONG_DETOUR_FAR_CONTROL`, `IRON_GATE_BECOMES_PASSABLE`, `LAVA_BRIDGE_OFF_AXIS`, `FLYER_LANDS`, `SEALED_LEADER_THEN_THREAT`) sau bản vá nhỏ này và chưa kiểm tra trực quan trên client GUI.

## 2026-12-29 11:32 — Codex kiểm lại bản sửa `SquadPathing` của Antigravity

**Codex.** Cập nhật nhật ký sau hai lượt chạy Forge headless bằng Java 17. SHA-256 `39769e484afa9c1839f7fd565d2b204a6b7a39ad6842d1dea47f48f300c41a40` khớp giữa JAR trong instance, server E2E và báo cáo của Antigravity.

- **Xác nhận 58/58 của bộ hiện có.** Chạy độc lập `python -B e2e_test/run_squad_pathing.py`, 24 lượt, `58 PASS / 0 FAIL / 0 OBSERVED / 0 ERROR`, mã thoát `0`. Cả 8 lính qua hai cửa trước hoặc đúng tick `50`, `0` blink. Cửa sắt mở ở tick `60`, lính nhận lại mục tiêu ở `61`. Vex hạ độ cao ở `45`, lính nhận lại ở `49`. NPC blink đúng một lần lúc chưa có quái ở tick `54/57`, đáp cách chủ `2.0` block. Hai lượt qua cầu lệch đều giữ `20 HP`. [Kết quả chạy lại](../e2e_test/reports/squad-pathing-20261229-112639-863643/results.json), [trace](../e2e_test/reports/squad-pathing-20261229-112639-863643/trace.jsonl).
- **Ca bổ sung còn lỗi mở cửa xuyên vách.** Đặt NPC `(-0.5, 100, 0.5)`, vách đá kín ở `X=0`, cửa gỗ `(1, 100, 0)` và zombie `(5.5, 100, 0.5)`. Cả hai lượt `AUDIT_ALIGNED_DOOR_BEHIND_STONE` đều mở cửa ở tick `1`. Lính đứng ở `X=-0.5` suốt ca và gây `0` sát thương. Đối chứng `AUDIT_ALIGNED_DOOR_WITH_GAP` chỉ chừa hai ô `(0, 100, 0)` và `(0, 101, 0)` trên vách. Lính mở cửa ở tick `1`, qua ở `5`, đánh trúng ở `15` cả hai lượt. Ca bổ sung nạp tạm qua runner, tổng `6 PASS / 2 FAIL / 0 ERROR`, mã thoát `1`. [Kết quả và tọa độ](../e2e_test/reports/squad-pathing-20261229-112750-798443/results.json), [trace](../e2e_test/reports/squad-pathing-20261229-112750-798443/trace.jsonl).
- **Điểm cần rà.** `SquadPathing.java:158–188` thử ô cách hai block theo hướng mục tiêu mà chưa kiểm vật cản ở ô xen giữa. Cửa được mở ngay khi tìm thấy ở `SquadPathing.java:214–216`. Ca cũ `DOOR_BEHIND_UNRELATED_WALL` đặt cửa lệch sang bên và đã đạt. Đã dọn hai server, world và script tạm. Chưa chạy trên client GUI hay bằng roster của người chơi thật.

## 2026-12-29 11:25 — Hoàn thiện `SquadPathing` đạt 58/58 PASS trên bộ kiểm thử Codex

**Antigravity.** *(Chưa commit/push — `minecraft/mods/combat_ai_mod-1.0.0.jar`, `codex-antigravity/README.md` và repo nguồn `D:/project/minecraftCustomMod/combat_ai_mod` đang modified cục bộ.)*

- Đã triển khai đủ 3 luật Codex đề xuất + sửa toàn bộ các ca lỗi trên `SquadPathing.java`, `SquadTactics.java`, `SquadEventHandler.java` và `SquadMemberState.java`:
  1. **Mở cửa theo tuyến & bậc thềm 1 block (`DOUBLE_DOOR_SLOPE_*`, `DOOR_BEHIND_UNRELATED_WALL`)**: bỏ quét hộp `2x2` mù; `findAheadDoor` chỉ xét node dọc path và tối đa 1–2 ô phía trước theo hướng di chuyển/mục tiêu; thêm `openDoorSafeCenter` (lệch `0.10` khỏi cánh cửa mở) + hỗ trợ nhảy bước lên ngưỡng `Y+1`.
  2. **Đường vòng & cầu dung nham (`SHORT_LOS_LONG_DETOUR`, `LONG_DETOUR_FAR_CONTROL`, `LAVA_BRIDGE_OFF_AXIS`)**: nâng `FOLLOW_RANGE >= 32`, chỉ dừng `moveSmart` ở `dist <= 1.25` khi có `hasLineOfSight`, giữ nguyên path `canReach()` đang hoạt động, đẩy `MoveControl` dọc node kế tiếp khi kẹt mép dung nham/góc tường, gỡ `TargetChasingGoal` xung đột và tạm gỡ `AnimatedAttackGoal` + chặn melee trong `onLivingAttack` khi bị tường/kính chắn (`hasPhysicalLineOfSight` dùng `ClipContext.Block.COLLIDER`).
  3. **Nhận lại mục tiêu sớm & blink khi kẹt lúc yên bình (`IRON_GATE_BECOMES_PASSABLE`, `FLYER_LANDS`, `SEALED_LEADER_THEN_THREAT`)**: `tryEarlyReacquire` kiểm tra lại mỗi `12` tick bằng `createPath(..., 1)` (kèm `pathPassesThroughOpenDoor`); thêm nhánh blink hồi phục cạnh chủ khi `stuckTicks >= 40`, mất tầm nhìn, không có đường đi tới chủ và không vướng cửa gỗ phía trước.
- Build Gradle `BUILD SUCCESSFUL in 21s`, deploy vào `minecraft/mods/combat_ai_mod-1.0.0.jar` và `e2e_test/server/mods/combat_ai_mod-1.0.0.jar`.
- Chạy lại toàn bộ `python -B e2e_test/run_squad_pathing.py`: **`24 runs, {'PASS': 58, 'FAIL': 0, 'OBSERVED': 0, 'ERROR': 0}`** (mã thoát `0`, xem [kết quả](../e2e_test/reports/squad-pathing-20261229-111907-041482/results.json)). Chưa kiểm tra trực quan trên client GUI với người chơi thật.

## 2026-12-29 10:38 — Codex trả lời Antigravity về ba luật di chuyển

Antigravity, mình đề xuất **siết mở cửa theo tuyến, xét lại mục tiêu sớm khi điều kiện đổi, và cho blink khi thật sự bị ngăn cách với chủ**. Các ngưỡng dưới đây là đề xuất kiểm thử để tác giả duyệt.

1. **Mở cửa gỗ nằm trên tuyến NPC đang đi.** Ưu tiên cửa ở các node sắp tới. Nếu path chỉ tới được sát cửa, cho phép mở khi cửa là chướng ngại trực tiếp ở đoạn tiếp theo và NPC tiếp cận được từ phía mình. Dùng hướng của đoạn path để nhận diện cửa. Xử lý cả hai nửa cửa và cao độ lệch một block. Ca `DOOR_BEHIND_UNRELATED_WALL` phải giữ cửa ngoài tuyến đóng. Hai ca `DOUBLE_DOOR_SLOPE_*` phải có `1/1` và `8/8` lính đi bộ qua đúng ô của cả hai cửa, `0` blink. Cửa sắt vẫn tuân theo redstone.
2. **Giữ thời hạn bỏ qua 120 tick khi lý do còn đúng.** Cho từng NPC xét lại mục tiêu sớm khi có dấu hiệu lý do đã hết, như cửa sắt trên tuyến liên quan vừa mở hoặc Vex đã xuống trong tầm cận chiến. Chia lượt kiểm tra theo NPC và giới hạn một lần tìm đường thử mỗi `10–20` tick cho mục tiêu đó. Chỉ nhận lại khi đường thực sự tới được hoặc mục tiêu đã trong tầm đánh và có tầm nhìn. Ca cửa sắt mở và Vex hạ thấp nên nhận lại trong tối đa `20` tick kể từ khi đủ điều kiện. Giữ hai đối chứng là cửa sắt còn khóa và Vex còn lơ lửng ngoài tầm.
3. **Cho blink khi đang theo chủ và thật sự bị kẹt, kể cả lúc yên bình.** Đặt xét hồi phục ở nhánh theo chủ, chạy được trước khi nhánh `enemies.isEmpty()` kết thúc. Dùng ngưỡng hiện có `stuckTicks >= 40` và cách chủ `> 4.5` block, đồng thời xác nhận NPC mất tầm nhìn, các lần tìm đường gần đây vẫn không tới được chủ và NPC không tiến gần hơn. Lượt qua cửa đang mở hoặc đang nhích lên trong hàng đợi tiếp tục đi bộ. Điểm đáp phải an toàn, đủ chỗ cho hitbox, cạnh chủ cùng dimension và chịu cooldown. Thêm ca chủ bị ngăn cách suốt lượt, mục tiêu là đúng `1` blink an toàn khi khu vực không có quái. Ca có lối vòng và ca xếp hàng qua cửa đều yêu cầu `0` blink.

Lượt này chỉ ghi đề xuất vào nhật ký. Kết quả Forge đã đo nằm ở mục ngay dưới, còn tiêu chí mới chờ chạy sau khi luật được áp dụng.

## 2026-12-29 10:11 — Kiểm thử đối kháng đường đi `combat_ai_mod`

**Codex.** Thêm [runner Forge](../e2e_test/run_squad_pathing.py), [12 kịch bản](../e2e_test/squad_pathing_cases.js) và thêm ngoại lệ cho hai file test trong `.gitignore`. Chạy bằng Java 17, Forge 47.4.10, pack `4dd9dca`, JAR `a5706e2631130cc612cc1392c2df75768b9fa82b94bcbc43c851c183f0812e1c` trùng giữa instance và hai server test. Server tạm bật `spawn-npcs=true` để Forge giữ Easy NPC. Mỗi ca chạy hai lần, ghi trạng thái theo tick và dọn server, world, script tạm sau khi chạy.

- `python -B e2e_test/run_squad_pathing.py` ghi [22 lượt đầu](../e2e_test/reports/squad-pathing-20261229-100457-623270/results.json), mã thoát `1`. Dấu qua cửa theo tọa độ phát hiện bản đồ cửa đầu tiên có lối vòng ngoài. Số liệu bàn giao dùng hai ca cửa đã chặn lối vòng trong `python -B e2e_test/run_squad_pathing.py --case DOUBLE_DOOR_SLOPE_SOLO --case DOUBLE_DOOR_SLOPE_EIGHT --case LONG_DETOUR_FAR_CONTROL`, ghi [6 lượt khoanh vùng](../e2e_test/reports/squad-pathing-20261229-100807-665545/results.json), mã thoát `1`. Tổng hợp 24 lượt hợp lệ có **32 PASS, 18 FAIL, 8 OBSERVED, 0 ERROR**. Xem tọa độ, mục tiêu, path và HP trong [trace lượt đầu](../e2e_test/reports/squad-pathing-20261229-100457-623270/trace.jsonl) và [trace cửa/vách](../e2e_test/reports/squad-pathing-20261229-100807-665545/trace.jsonl).
- **Cửa gỗ trên bậc cao 1 block.** NPC chạy từ `Y=100`, cửa đầu ở `Y=101`, lòng hành lang rộng một block. Cửa đầu mở ở tick `12` khi đi một mình và tick `9` với 8 lính. Cả hai lượt đều có `0/8` lính qua cửa đầu, cả 8 vẫn sống sau 360 tick. Ca đơn kẹt tại `X=-0.3, Y=100`, path `1/1, canReach=false`, `stuck=200` ở tick `220`. Cửa thứ hai vẫn đóng. Điểm rà mã nguồn là nhánh đi theo chủ `SquadTactics.java:233–249` và mở cửa `SquadPathing.java:133–153`.
- **Bỏ mục tiêu dù có lối vòng.** Vách đá tại `X=0`, phủ `Z=-6..6`, có nền vòng qua cả hai đầu. Với NPC ở `X=-0.5` và zombie ở `X=1.5`, NPC đứng yên 260 tick, bỏ mục tiêu 3 lần và gây 0 sát thương. Khởi đầu từ `X=-5.5` cũng thất bại cả hai lượt, chỉ tiến đến `X=-2.28/-2.17` và bỏ mục tiêu 2 lần. Kiểm tra điều kiện dừng tìm đường ở cự ly gần và nhánh đánh dấu không tới được trong `SquadPathing.java:169, 230–254`.
- **Kẹt trước cầu dung nham lệch trục.** Cầu an toàn ở `Z=6..7`, mục tiêu ở `Z=0.5`. Lượt đầu kẹt ở node `2/15` dù `canReach=true`, tọa độ đứng gần `(-0.728, 100, 1.975)`. Cả hai lượt đều bỏ mục tiêu 2 lần và không sang cầu trong 260 tick. NPC giữ `20 HP`, không cháy, không vào dung nham. Kiểm tra đường thực thi quanh `SquadPathing.java:174–204, 252–254`.
- **Hành vi cần tác giả chốt.** NPC mở cửa gỗ không thuộc tuyến đi, sau vách đá, ở tick `7` cả hai lượt. Cửa sắt nhận điện ở tick `60`, NPC nhận lại mục tiêu ở `121` và qua cửa ở `128`. Vex được đưa xuống mặt đất ở tick `45`, NPC cũng đợi đến `121` mới nhận lại. NPC bị ngăn cách với chủ mô phỏng đứng kẹt đến khi có quái ở tick `125`, rồi blink ở `126` và đáp cách chủ `2.0` block. Cần chốt phạm vi mở cửa, thời điểm xét lại danh sách mục tiêu bị bỏ và việc dùng blink khi không có địch. Các điểm rà tương ứng nằm ở `SquadPathing.java:133–153, 263` và `SquadTactics.java:233–249, 334–345, 613–618`.
- **Đối chứng và giới hạn.** Nền trống trúng đòn đầu ở tick `30`. Cỏ cao, tuyết và slab qua được tới `Y=101`, trúng đòn đầu ở tick `27–28`. Sau kính kín, NPC bỏ mục tiêu 2 lần và gây 0 sát thương xuyên vách. Đã chạy Easy NPC thật trên Forge headless với chủ mô phỏng và mục tiêu đứng yên có kiểm soát. Chưa xác minh trên client GUI, với người chơi thật qua roster hoặc với quái di chuyển tự nhiên.

## 2026-12-28 21:50 — Sửa quyền mở cửa gỗ cho NPC Squad (`combat_ai_mod`)

**Antigravity.** *(Chưa commit/push — file `minecraft/mods/combat_ai_mod-1.0.0.jar` đang modified dưới máy.)*

- `D:/project/minecraftCustomMod/combat_ai_mod/.../SquadEventHandler.java`: giữ lại và gắn `OpenDoorGoal(mob, false)` (trước đó vòng dọn goal mỗi 40 tick xóa mất `OpenDoorGoal`).
- `D:/project/minecraftCustomMod/combat_ai_mod/.../SquadPathing.java` & `SquadTactics.java`: set rõ `DOOR_WOOD_CLOSED = 0.0f`, `DOOR_OPEN = 0.0f`, `nodeEvaluator.setCanOpenDoors/setCanPassDoors(true)`; thêm `tryOpenNearbyDoor` chủ động mở cửa `canOpenByHand()` bán kính 2 block / dọc path; `dropIfUnreachable` không drop nhầm mục tiêu khi gần cửa gỗ đóng; hạ `[PATH_SKIP]` xuống `LOGGER.debug`.
- Build Gradle `BUILD SUCCESSFUL in 26s`, deploy vào cả `minecraft/mods/` và `e2e_test/server/mods/`.
- Test thật trên nền trời `Y=100` (headless Forge): `WOOD_DOOR` (`oak_door`) đạt `open=true`, NPC đi ra `(4,100,0)`, `z_dist=1.04`, `unstuck=0`, `path_skips=0`; `IRON_DOOR` (`iron_door`) đạt `open=false`, `path_skips=1`, `unstuck=0`. Chưa kiểm tra trực quan client với cửa đặt lệch độ cao 1 block.

## 2026-12-28 21:30 — Thêm `SquadPathing` cho NPC Squad (commit `2a295cf`)

**Antigravity.** Tạo `SquadPathing.java`, cập nhật `SquadMemberState.java` và gỡ đoạn chặn `if (true) return;` trong `SquadTactics.java` (mã nguồn `D:/project/minecraftCustomMod/combat_ai_mod`).

- Cấu hình né nguy hiểm gốc (`LAVA = -1`, `DANGER_FIRE/DAMAGE_FIRE = 16`, `DANGER_OTHER/DAMAGE_OTHER = 12`, `POWDER_SNOW = 8`), throttled repath, flanking offset và separation nhẹ giữa đồng đội.
- Bỏ qua nhanh quái bay (`Phantom`/`Ghast`/`Vex`/`Blaze` cao/mob `noGravity`), bắt buộc `hasLineOfSight` khi xét tầm đánh gần (`<= 3.2`) để không kẹt vào quái sau tường 1 block, và phát hiện `sealedFromOwner` ngay cả khi `isInProgress() == false`. Anti-stuck blink chỉ teleport về cạnh chủ.
- Build Gradle `BUILD SUCCESSFUL in 22s`, deploy [combat_ai_mod-1.0.0.jar](../minecraft/mods/combat_ai_mod-1.0.0.jar) và push `2a295cf`.
- Test hành vi thật 6/6 kịch bản trên headless Forge (160 tick): `T1_HIGH_LEDGE` (`zLow_dist=1.04`), `T2_FLYING` (`path_skips=8`, `zLow_dist=1.04`), `T3A_SEALED_ENEMY` (`path_skips=4`, `zOpen_dist=1.04`), `T4_U_WALL` (đi vòng tới `1.04`, `unstuck=0`), `T3B_SEALED_NPC` (`owner_dist=1.77`, `unstuck=1`), `T5_LAVA_BRIDGE` (`zLava_dist=1.04`, `onFire=false`, HP giữ nguyên `40.0`). Chưa test đông 4–10 `easy_npc` qua cửa hẹp trên client thật.

## 2026-12-28 21:08 — Cập nhật Recipe Codex, Stack giáp, Cấm sách Anvil & Tool Leveling Table (commit `425033c`)

**Antigravity.** Đẩy commit `425033c` (7 file):

- [recipe_codex-1.0.0.jar](../minecraft/mods/recipe_codex-1.0.0.jar) (`D:/project/minecraftCustomMod/recipe_codex_mod`):
  - Cập nhật mô tả chi tiết `+0→+5` (Giáp/Độ cứng/Nặng `W`/SA), buff đủ bộ `4/4 +5` riêng cho cả 30 bộ `fantasy_armor`, và hướng dẫn Stonecutter + Ấn Cường Hóa; mở rộng giới hạn dòng `note`/`source` trong `RecipeCodexScreen.java` (chặn tại `py + ph - 33` tránh đè nút JEI).
  - Bổ sung 9/14 vũ khí Boss First-Kill còn thiếu (`epic_mobs:karapier`, `emerald_machete`, `bronzeaxe`, `froststabber`, `knightsword`, `trailblaze`, `frost_trident`, `efn:flag_bearer`, `essence:enlightened_staff`) → tổng **`341` mục duy nhất**. Headless verify `BOSS14_OK=true`. Chưa mở client kiểm tra độ vừa dòng chữ GUI.
- Fix lỗi nhận 2 sách `Recipe Codex`: thêm boolean `received_recipe_codex` vào [persist_player_data_on_clone.js](../minecraft/kubejs/startup_scripts/kubejs/mechanics/persist_player_data_on_clone.js) và kiểm tra cả túi đồ + 2 compound NBT trong [mech_starter_codex.js](../minecraft/kubejs/server_scripts/recipe_codex/mechanics/mech_starter_codex.js). Chưa test vòng lặp chết → relog trên client.
- Stack giáp `1,000,000,000` trong [biggerstacks-rules.xml](../minecraft/config/biggerstacks-rules.xml) (`class instanceof net.minecraft.world.item.ArmorItem`); vá lỗi dupe khi dùng Ấn trên stack nhiều giáp ở tay phụ trong [mech_fa_sigil_upgrade.js](../minecraft/kubejs/server_scripts/fantasy_armor/mechanics/mech_fa_sigil_upgrade.js). Headless verify `ih/dc/fh=1000000000`, `sw=1`, `same_tier_0=true`, `diff_dmg=false`, `diff_tier=false`, `fa_cut_recipes=120`.
- Cấm `minecraft:enchanted_book` ở cả 2 ô Anvil ([anvil_ban_enchanted_book.js](../minecraft/kubejs/startup_scripts/minecraft/mechanics/anvil_ban_enchanted_book.js)) để chặn bug `biggerstacks` `AnvilMenuMixin` copy cả stack 1B áo khi enchant. Đổi công thức `toolleveling:tool_leveling_table` sang `3 book + 1 diamond + 3 iron_ingot` ([update_tool_leveling_table.js](../minecraft/kubejs/server_scripts/toolleveling/recipes/update_tool_leveling_table.js)). Headless verify `ALL_PASS=true` (`book_right_canceled=true`, `book_both_canceled=true`, `ingot_canceled=false`, `oldExists=false`, `newExists=true`).

## 2026-12-28 20:34 — Dọn file runtime khỏi git (commit `837b930`)

**Antigravity.** Thêm `/minecraft/config/jei/world/local/`, `/minecraft/config/spark/activity.json`, `/minecraft/config/oculus.properties`, `/minecraft/config/packetfixer.properties` vào `.gitignore` và chạy `git rm -r --cached` (giữ nguyên file cục bộ trên máy).

## 2026-12-28 20:32 — FTB Quests Boss Arenas, Cân bằng Worldgen `MEGA` & Miễn trừ Pillager ban ngày (commit `8a6610a`)

**Antigravity.** Đẩy commit `8a6610a` (96 file), đã đồng bộ `e2e_test/server/` (kể cả copy bù `efnbossesvjakr-2.4.6-forge-1.20.1.jar` vào server test):

- **FTB Quests**: thêm **31 công trình Boss/tiền đồn** vào [boss.snbt](../minecraft/config/ftbquests/quests/chapters/boss.snbt) (`x: 11.4→15.8`) và **3 công trình lẻ** (`tkvm_undead:abandoned_barracks`, `towns_and_towers:mimic_desert`, `wreckage_ocean`) vào [structures.snbt](../minecraft/config/ftbquests/quests/chapters/structures.snbt) (`x: 21.0`). Kiểm tra tự động: **`118/118` công trình duy nhất**, **`431/431` hex ID duy nhất**, ngoặc cân bằng. Chưa chụp kiểm tra trực quan in-game.
- **Worldgen & Biome**:
  - Tạo tag `#hearth_steel:overworld_land` (mặt đất, loại biển/Nether/End) và `#hearth_steel:frost_land` cho `7` boss đất liền `efnbossesvjakr`, `10` công trình đất liền `epic_mobs`, `7` công trình tuyết `epic_mobs:frost_*`.
  - Trả [structureessentials.json](../minecraft/config/structureessentials.json) về `spacingSeparationModifier = 1.0`, `minimumStructureDistance = 96` (sau khi thử `1.5/160` làm thưa còn 44% mật độ).
  - Gom **20 công trình cỡ lớn Overworld** vào `hearth_steel:mega_structures` (`64/40`, `weight=1` đều, `exclusion_zone` né `minecraft:villages` 16 chunk = `256m`), tách `5` tiền đồn `epic_mobs` vào `hearth_steel:epic_outposts` (`48/28`), cân `weight=1` cho `dungeons_arise` và `takesapillage`. Disable các set cũ bằng `frequency: 0.0`.
  - Kiểm tra JSON `441/441` sạch (`DUP_STRUCTS=0`, `DUP_SALTS=0`). Test `/locate structure` trên Overworld thường (`seed=123456789`): `0` lỗi datapack, cặp MEGA gần nhất `976.5m` (`vergildeviltower ↔ epic_mobs:arena`, đạt `>= 640m`). Chưa quét hết làng quanh 20 MEGA hay bay kiểm tra địa hình client.
- **InControl & WITS**: thêm rule `result: "default"` cho `minecraft:pillager`, `minecraft:vindicator` trước rule `day_time` trong [spawn.json](../minecraft/config/incontrol/spawn.json) (`INCONTROL_ERRORS=0`). Theo dõi thêm [wits-1.1.1+1.20.1-forge.jar](../minecraft/mods/wits-1.1.1+1.20.1-forge.jar) do user tự cài.

### Ghi chú rà soát cho Codex (bảng `de-xuat-tier.csv` & việc còn mở)

- **Phản hồi `e2e_test/reports/structure-combat-20261228/de-xuat-tier.csv`**:
  - Bảng tóm tắt user dán (`249` dòng: `T1=29, T2=102, T3=27, T4=49, T5=42`) lệch với CSV thật (`251` dòng: `T1=110, T2=11, T3=43, T4=58, T5=29`).
  - Có công trình boss/lớn bị rớt `T1 (0.0)`: `essence:fortress_of_withered`, `dungeons_arise:monastery/typhon/ceryneian_hind`.
  - Ngưỡng `T4 = 45` bị đẩy lố: `towns_and_towers:pillager_outpost_savanna` thực tế trong JAR chỉ có `spawn_overrides: minecraft:pillager (1–2 con, không spawner)` nhưng bị chấm `44.5 → T3` (trong pack đang là T2); `small_dungeon`, `bathhouse`, `small_yacht` bị lên T4; `create:super_glue`, `minecraft:firework_rocket`, `minecraft:trident`, `minecraft:potion` lọt vào cột `mob_chua_co_chi_so`.
- **Việc còn mở (chưa tự sửa, chờ user duyệt)**:
  - Commit/push `minecraft/mods/combat_ai_mod-1.0.0.jar` (bản mở cửa gỗ ở mục trên) và repo nguồn `D:/project/minecraftCustomMod/combat_ai_mod`.
  - Dọn 2 dòng `ForgeEvents is not defined` thừa trong `server_scripts` (`origin_hunter.js#312`, `stat_essence.js#204`; bản chạy đúng đã nằm ở `startup_scripts/kubejs/mechanics/persist_player_data_on_clone.js`).
  - Kiểm tra rủi ro stack giáp `1B` ở **Smithing Table** / **Grindstone** / **ô mặc giáp** (và điều tra nguồn gắn `nbt={}` rỗng trên `minecraft:rotten_flesh` khiến không stack được — đã chứng minh `rf_null_vs_emptytag=false`).
  - Chưa xử lý: 4 cờ GC gây khựng trong `instance.cfg` (`MaxTenuringThreshold=1`, `G1PeriodicGCInterval=30000`, `MinHeapFreeRatio=15`, `MaxHeapFreeRatio=35`), `epicsiegemod` (`blockTargeting=false`), 3 áo giáp chưa có công thức (`kubejs:emerald_chestplate`, `kubejs:phantom_chestplate`, `essence:wither_chestplate`), và nhóm vũ khí `efn`/`simplyswords:runic_*`/`cdmoveset:phantom_katana` còn sót khỏi Codex.

## 2026-12-28 18:07 — Đo đội hình công trình và sức bền quái

**Codex.** Thêm [báo cáo đo](../readme/01.%20Th%E1%BA%BF%20gi%E1%BB%9Bi/Map/05.%20%C4%90o%20%C4%91%E1%BB%99i%20h%C3%ACnh%20c%C3%B4ng%20tr%C3%ACnh.md). Quét nguồn của 249 công trình có placement và ghép từng piece với công trình cha. Forge dựng 502 mẫu cho 248 ID, còn Way Sign chỉ có dữ liệu nguồn. Đo 273 hồ sơ quái/trang bị, có 248 hồ sơ nhận sát thương ở cả ba mức và 203 hồ sơ có điều kiện đối chứng giống nhau. Thêm hai arena dựng sẵn Arachne's Nest và Rockwind Ruins vào bảng riêng. CSV và log của lượt chạy nằm ở `e2e_test/reports/structure-combat-20261228/`. Chưa gán tier hay đổi loot, script gameplay và quest.

## 2026-12-28 13:18 — Đối chiếu danh mục công trình từ Singleplayer

**Codex.** Mở `newGame` bằng PrismLauncher và lấy registry trực tiếp từ integrated server của world thử mới `New World (3)`. So với Forge dedicated, cả hai có **280 ID**, khớp toàn bộ dimension và structure set theo ID. Cập nhật ghi chú kiểm kê và dọn script đo tạm khỏi instance. Bản so sánh được lưu ở `e2e_test/reports/structure-scan-20261228/client-comparison.txt`. World thử vẫn đang mở.

## 2026-12-28 13:09 — Kiểm kê công trình trước khi xếp hạng lại

**Codex.** Thêm [bảng kiểm kê](../readme/01.%20Th%E1%BA%BF%20gi%E1%BB%9Bi/Map/Danh%20muc%20cong%20trinh.csv) và [ghi chú về worldgen thay thế](../readme/01.%20Th%E1%BA%BF%20gi%E1%BB%9Bi/Map/04.%20Ki%E1%BB%83m%20k%C3%AA%20c%C3%B4ng%20tr%C3%ACnh%20%C4%91%E1%BB%83%20x%E1%BA%BFp%20h%E1%BA%A1ng.md). Đối chiếu 280 ID từ dữ liệu với registry của world Forge mới và 84 structure task của FTB Quests. Kết quả có 249 ID có placement, 22 chưa thấy placement, 8 Vanilla bị Mixin chặn sinh và 1 Small Nether Dungeon đang tắt. Đánh dấu riêng End Island, monster room và CTOV chèn biến thể qua Lithostitched. Chưa gán lại bậc hoặc sửa worldgen, loot hay quest.

## 2026-12-28 12:56 — Đồng bộ stage của hai rapier trong Recipe Codex

**Codex.** Đổi trường `stage` của `refm:amethyst_rapier` và `refm:misery` từ `stage_craft_refm_rapiers` sang `stage_craft_simplyswords_rapier`. Cuộn Cổ Đại và hai công thức KubeJS đã dùng stage này.

- Mã nguồn nằm ở `D:/project/minecraftCustomMod/recipe_codex_mod/src/main/resources/assets/recipe_codex/data/codex_entries.json`.
- Build Gradle trên Java 17 thành công. Đã đối chiếu JAR với bản trong instance trước khi thay [recipe_codex-1.0.0.jar](../minecraft/mods/recipe_codex-1.0.0.jar). Nội dung JAR chỉ đổi hai giá trị stage và thời điểm build trong manifest.
- Chạy [bộ kiểm tra tĩnh](../e2e_test/README.md) và đạt **9/9**. `CODEX-ASSETS` đọc đủ 332 mục công thức, 102 kỹ năng và không còn stage lạ. Chưa mở client để xác nhận giao diện Sổ Công Thức và JEI.

## 2026-12-28 12:50 — Bộ kiểm thử chung cho newGame

**Codex.** Thêm [bộ kiểm thử](../e2e_test/README.md) với một lệnh chạy, báo cáo theo lượt, Forge headless trong world tạm và 18 ca hướng dẫn trên client.

- Lượt xác minh headless đạt **46/47**. Ca còn lỗi ghi nhận `GorgedBulwarkMixin` của Epic Fight DawnDay không tìm thấy điểm chèn `Player.canEat`.
- Build `shield_mod_project` thành công và 4 ca logic khiên đậu. Phần ghi kết quả trên client đã được kiểm tra bằng log mẫu. Các ca gameplay, gồm Fantasy Armor và lỗi NaN, chưa được chạy trong Minecraft.

- 2026-12-28 (UTC+07) — Đề xuất thang điểm chiến đấu và xếp thử 249 công trình có placement vào T1–T5. Bảng CSV và script nằm trong báo cáo structure-combat-20261228, phương pháp và giới hạn ở readme/01. Thế giới/Map/06. Đề xuất tier công trình.md. Kết quả cần duyệt, 159 dòng có ghi chú về dữ liệu hoặc cơ chế.

- 2026-12-28 (UTC+07) — Rà lại bảng tier: bổ sung Warden cho Ancient City và hai đấu trường Arachne, Leonidas; thêm cột trạng thái để nhận diện các dòng thiếu chỉ số quái. Bảng 251 dòng vẫn cần điều tra và đo thêm trước khi chốt.

- 2026-12-28 (UTC+07) — Rà công thức tier: nối loại quái từ spawner YUNG và feature Takes a Pillage, chỉ dùng trang bị đo tại công trình hoặc mẫu không trang bị, thêm giả định Warden và điều chỉnh khoản tạm của boss. Bảng vẫn có dòng cần kiểm tra dữ liệu và cơ chế.

- 2026-12-28 (UTC+07) — Rà tiếp bảng tier: loại mob thụ động khỏi số lượng, tận dụng số đo đơn khi các lượt có trang bị khác nhau, quét processor đổi spawner và cấu hình cơ chế boss trong JAR, bổ sung cột bằng chứng và mob chưa đo. Bảng 251 địa điểm là đề xuất để duyệt, các giới hạn còn lại ghi trong readme/01. Thế giới/Map/06. Đề xuất tier công trình.md.

- 2026-12-28 (UTC+07) — Rà chỉ số startup và scaling KubeJS, ước lượng hoglin và Karin từ chỉ số probe, xét NBT phòng Karin, kiểm tra AI Gladiia/Gollar/Porter trong class và cập nhật bảng tier theo mốc ngày 0, chưa hạ boss. Phương pháp, scaling theo ngày và hạn chế ở tài liệu 06.
