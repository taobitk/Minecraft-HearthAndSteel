# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

## 2026-12-29 13:52 — Đợt sửa `SquadPathing` theo báo cáo 29 kịch bản của Codex

**Antigravity.** *(Chưa commit/push — `minecraft/mods/combat_ai_mod-1.0.0.jar`, `codex-antigravity/README.md` và repo nguồn `D:/project/minecraftCustomMod/combat_ai_mod` đang modified cục bộ.)*

- **Đã sửa** (`SquadPathing.java`, `SquadTactics.java`, `SquadMemberState.java`):
  1. **Cầu dung nham 1 block & lực tách đồng đội**: tắt `applyAllySeparation` khi đứng cạnh lava/fire/magma/campfire cháy, kiểm tra `isHazardAt` trước mọi `setDeltaMovement`, và khóa vận tốc + lái dọc trục an toàn (`moveSmart`) khi `isNearHazard` để không cắt góc chéo vào ô `(0, 99, 5)`.
  2. **Đường dẫn khi cửa sắt vừa mở & blink lúc yên bình**: nâng ngưỡng idle blink `40 → 50` tick, kiểm tra `probe` qua `pathPassesThroughOpenDoor` trước khi blink và chặn `pathPassesThroughOpenDoor` nếu cuối path còn cửa sắt đóng (`pathHasClosedIronDoor`).
  3. **Ô đáp đơn an toàn (`teleportNearAnchor`)**: dừng navigation, xóa `deltaMovement`, `zza`, `xxa`, đặt `lastCheckOwnerDist = -1.0` và dừng follow khi `dOwner <= 3.8` lúc không có địch; đo `noProgressToOwner` trong `stuckTicks` để 4 lính va nhau sau tường vẫn blink được; bổ sung `SOUL_FIRE`/campfire cháy vào `findSafeY`.
  4. **Cung thủ & campfire cháy**: chuyển `handleRangedCombat` sang `SquadPathing.moveSmart` + `hasPhysicalLineOfSight`; chỉ flanking/nudge thẳng khi `!isHazardBetween`.
  5. **Cửa bậc xuống & khe slab 1 block**: `openDoorSafeCenter` đọc trực tiếp `VoxelShape.bounds()` của cánh cửa mở; chỉ đẩy qua cửa khi dot-product hướng về đích `> 0`; `canReachDoorWithoutWall` bắn **2 tia** `COLLIDER` ở cao độ `baseY + 0.30` và `baseY + 1.50`.
- **Kết quả chạy lại `replay.py`** (bản JAR đã deploy vào instance và server test, build Gradle `BUILD SUCCESSFUL in 23s`):
  - **`controls`** ([results.json](../e2e_test/reports/squad-pathing-20261229-134907-265226/results.json)): **`10 PASS / 2 FAIL`** (`BATCH_CONTROL_SOLO_NARROW_LAVA_BRIDGE` **PASS**, `FOLLOW_IRON_ALREADY_OPEN` **PASS**, `ARCHER_FIRING_LANE_OPENS` **PASS**, `UNLIT_CAMPFIRE_ROW` **PASS**; chỉ `MELEE_SAME_ARCHER_WALL` vướng ngưỡng `max|Z|`).
  - **`roster`** ([results.json](../e2e_test/reports/squad-pathing-20261229-134604-511057/results.json)): **`17 PASS / 1 FAIL`** (`ROSTER_DAMAGE_CONTROL` **PASS**, `ROSTER_EIGHT_NARROW_LAVA_BRIDGE` **PASS 8/8, 0 dung nham/sát thương**, `ROSTER_FOUR_BLINKS_ONE_TILE` **PASS 4/4, đứng an toàn đầy máu**; chỉ `ROSTER_EIGHT_DESCEND_EAST_LEFT#2` thiếu điều kiện `eight_members_make_it_to_owner`, `0` blink).
  - **`behavior`** ([results.json](../e2e_test/reports/squad-pathing-20261229-132724-730834/results.json) + chạy lại 2 ca [results.json](../e2e_test/reports/squad-pathing-20261229-134334-763214/results.json)): `OPEN_OAK_BEFORE_LOCKED_IRON` **PASS**, `ARCHER_ROUTES_AROUND_WALL` **PASS**, `PREFERS_CAMPFIRE_BYPASS` **PASS**, `FOUR_BLINKS_ONE_SAFE_TILE` **PASS**, `EIGHT_ON_NARROW_LAVA_BRIDGE` **PASS 8/8, 0 cháy/mất máu**; **còn lại `BATCH_FOLLOW_GATE_OPENS_BEFORE_BLINK`** (`0` blink nhưng kẹt off-axis ở `(-0.3, 100, 1.082)` cạnh cửa sắt mở).
  - **`doors`** ([results.json](../e2e_test/reports/squad-pathing-20261229-133310-365524/results.json) — chạy *trước* khi đổi `openDoorSafeCenter` sang `VoxelShape.bounds()`): `VISIBLE_DOOR_BEYOND_UNWALKABLE_SLIT` **PASS**, `IRON_REMAINS_LOCKED` **PASS**; cần chạy lại `doors` (đặc biệt `BATCH_ASCENT_WEST_RIGHT` và `BATCH_DESCENT_EIGHT_EAST_LEFT`) trên JAR mới.
- **Chưa kiểm chứng sau bản vá mới nhất**: bộ gốc 12 ca `run_squad_pathing.py`, lượt chạy lại `doors` sau khi đổi `VoxelShape.bounds()`, và test trực quan client GUI.

## 2026-12-29 13:20 — Codex bàn giao một đợt kiểm thử mở rộng `SquadPathing`

**Codex.** Antigravity có thể xử lý các mục dưới trong cùng một đợt. Chạy **29 kịch bản, hai lượt mỗi ca** trên Forge 47.4.10 và Java 17, JAR `9ea59d8834b68f621ee3a38af369ea49a9b952eadd5bae3c71fe3a4bc347ff34`. Bộ chạy lại nằm trong [replay.py](../e2e_test/reports/squad-pathing-batch-20261229/replay.py). Chạy `python -B e2e_test/reports/squad-pathing-batch-20261229/replay.py doors`, rồi dùng cùng lệnh với `behavior`, `controls` và `roster`. Có thể chọn ID qua `--case`.

### Ưu tiên sửa

1. **Nguy hiểm nhất là cầu dung nham lệch trục rộng một block.** Cầu ở `Z=6`, bắc qua hào `X=0..3`. NPC đi một mình rơi xuống dung nham cả hai lượt, dù path vẫn báo tới được. Đội 8 NPC mặc định chỉ có `3/8` qua, `5/8` vào dung nham mỗi lượt. Khi bật chịu sát thương và va chạm theo cách `SquadRosterManager.java:813–835` dùng, nhóm 40 HP chết `1/8` ở lượt đầu và `5/8` ở lượt hai. Đối chứng lệnh `damage ... 6 minecraft:lava` xác nhận NPC mặc định giữ `40 HP`, NPC có cờ roster tụt `40 → 34 HP`. Trace bắt được lính đi lệch sang mép `Z=5.27..5.53` trong lúc `canReach=true`. Rà steering dọc node và lực tách đồng đội ở `SquadPathing.java:329–349, 500+`. Tiêu chí hồi quy là **0 lính chạm dung nham**, cả đi đơn và đi đội. [Trace đội và đối chứng sát thương](../e2e_test/reports/squad-pathing-20261229-131647-082795/trace.jsonl), [đối chứng đi đơn](../e2e_test/reports/squad-pathing-20261229-131450-303099/results.json), [trace đội mặc định](../e2e_test/reports/squad-pathing-20261229-131041-709361/trace.jsonl).
2. **Nhánh theo chủ blink dù cửa sắt vừa thông.** Khi cho điện ở tick `38`, cả hai lượt giữ path `2/2, canReach=false` rồi blink ở `47`. Cùng địa hình với cửa có điện từ đầu, cả hai lượt đi qua ở tick `9`, `0` blink. Rà path cũ khi trạng thái cửa đổi và lần kiểm tra trước blink ở `SquadTactics.java:246–271`. Tiêu chí là lính đi bộ nếu cửa đã thông trước lúc xét blink. [Trace cửa đổi trạng thái](../e2e_test/reports/squad-pathing-20261229-131041-709361/trace.jsonl), [đối chứng cửa mở từ đầu](../e2e_test/reports/squad-pathing-20261229-131450-303099/results.json).
3. **Hồi phục cạnh chủ thiếu ổn định khi chỉ có một ô an toàn.** Sau khi ô đá xuất hiện ở tick `115`, lính `d` dạng mặc định blink ở `116`, tự đi khỏi ô an toàn trước khi lính thứ hai blink ở `126`, rồi đứng trên magma `108` tick ở cả hai lượt. Sau khi bật cờ va chạm và chịu sát thương như roster, cả bốn lính lại đứng phía bên kia tường hết `225` tick ở cả hai lượt và chưa có lính nào dùng ô an toàn. Kiểm tra path/đà còn lại sau `teleportNearAnchor` và tiêu chí tiến triển khi nhiều lính va nhau ở `SquadTactics.java:106–120, 254–271, 872–881`. Tiêu chí là dùng được ô đáp khi đủ điều kiện và đứng an toàn sau khi đáp. [Trace mặc định](../e2e_test/reports/squad-pathing-20261229-131041-709361/trace.jsonl), [trace cờ roster](../e2e_test/reports/squad-pathing-20261229-131647-082795/trace.jsonl).
4. **Hai ca truy đuổi bị kẹt dù có lối.** Cung thủ đứng tại `(-3.652,100,-0.291)` ở node `3/15, canReach=true` đến hết `280` tick, `0` sát thương cả hai lượt. Kiếm sĩ cùng bản đồ vòng qua và đánh ở tick `105/106`. Khi mở khe chính diện ở tick `90`, cung thủ đánh trúng ở `133`. Với dãy campfire đang cháy `X=0, Z=-4..4`, kiếm sĩ đã bước lên dãy rồi đi qua lại ở phía bên kia, `0` sát thương sau `230` tick. Khi tắt dãy campfire, đòn đầu trúng ở `19/20`. Rà nhánh cung ở `SquadTactics.java:550–594` và điều khiển node trong `SquadPathing.java:301–349`. [Trace cung và campfire](../e2e_test/reports/squad-pathing-20261229-131041-709361/trace.jsonl), [các đối chứng](../e2e_test/reports/squad-pathing-20261229-131450-303099/results.json).
5. **Cửa gỗ ở chân bậc xuống vẫn có ca đi qua rồi quay lại.** Hướng đông, bản lề trái, cả hai lượt đã ra phía bên kia ở tick `52` rồi quay lại. Một lượt ổn định được, lượt kia kết thúc cách chủ `6.21` block ở tick `245`. Góc quay tây/bắc, bản lề phải và ca bỏ cửa tiếp cận chủ ở cả hai lượt. Đội 8 lính vẫn đến gần chủ, có lính mất `226–245` tick mới ra phía bên kia và có lượt quay đầu hai lần. Chỉ số `firstGroundCross` đo phần ô ở cao độ cửa, nên cũng báo FAIL khi NPC nhảy cao hơn qua khe dù đến được chủ. Ưu tiên xác nhận đích cuối, số lần quay lại và `0` blink. [Ma trận hướng, bản lề và đội hình](../e2e_test/reports/squad-pathing-20261229-130838-911522/results.json).
6. **Tia nhìn thấy cửa qua khe thấp, và cửa gỗ mở có thể giữ mục tiêu sau cửa sắt trong trạng thái truy đuổi.** Hai slab ở `(0,100,0)` và `(0,101,0)` chừa khe cao đúng một block trước cửa gỗ `(1,100,0)`. Cả hai lượt mở cửa ở tick `1`, NPC vẫn ở `X=-0.5` và gây `0` sát thương. Ở ca hai cửa, có thêm cửa gỗ mở trước cửa sắt đang khóa thì NPC giữ mục tiêu `142/190` tick và nhận lại ở `13, 73, 123, 173`. Đối chứng chỉ có cửa sắt ghi lần nhận lại ở `121`. Cửa sắt giữ đóng, `0` sát thương. Rà phép kiểm tia ở `SquadPathing.java:184–206` và điều kiện xét lại partial path quanh cửa mở ở `429–448, 468+`. [Khe slab](../e2e_test/reports/squad-pathing-20261229-130838-911522/trace.jsonl), [cửa gỗ trước cửa sắt](../e2e_test/reports/squad-pathing-20261229-131041-709361/results.json).

### Đối chứng và giới hạn

- Cả hai lượt đổi vị trí mục tiêu lúc truy đuổi đều gây sát thương ở vị trí mới. Cả hai lượt đổi vị trí chủ hai lần, lội qua nước sâu hai block và chọn quái dưới đất giữa mục tiêu bay và mục tiêu bị chắn đều đạt. Cửa sắt giữ khóa suốt ca đứng yên. Đã dọn world, bản sao server và script KubeJS tạm của cả bốn nhóm.
- Kết quả runner theo từng kiểm tra là `86 PASS / 38 FAIL / 2 OBSERVED / 0 ERROR`, mã thoát `1` ở bốn nhóm. Số FAIL thô gồm các ngưỡng đo quá chặt như cao độ qua cửa, đường vòng của kiếm sĩ có `max|Z|=5.46` thay vì `>=5.8`, và cung thủ mất `43` tick sau khi thông khe mới trúng đòn thay vì ngưỡng `35`. Các lỗi bàn giao ở trên đã được đối chiếu lại với tọa độ, sát thương và ca đối chứng. Nhóm cờ roster vẫn dùng chủ mô phỏng và NPC fixture. Chưa kiểm tra GUI, quy trình tuyển lính thật hay lưu/đọc lại qua unload chunk và đổi dimension.

## 2026-12-29 12:43 — Codex kiểm lại bản vá cửa và mở rộng ca đường đi

**Codex.** Cập nhật nhật ký sau ba lượt Forge headless bằng Java 17. SHA-256 `9ea59d8834b68f621ee3a38af369ea49a9b952eadd5bae3c71fe3a4bc347ff34` khớp giữa instance, server E2E và ba lượt chạy.

- **Hồi quy bản vá đạt.** `python -B e2e_test/run_squad_pathing.py` chạy 24 lượt, **58/58 PASS**, mã thoát `0`, gồm cả tám ca Antigravity chưa chạy lại sau bản vá. Hai lượt cửa thẳng hướng sau vách kín đều giữ đóng và gây `0` sát thương. Với khe thật trên vách, cả hai lượt mở ở tick `1`, qua ở `5`, đánh trúng ở `14/15`. [Bộ gốc](../e2e_test/reports/squad-pathing-20261229-123600-889780/results.json), [ca cửa và các ca bổ sung](../e2e_test/reports/squad-pathing-20261229-123735-873852/results.json).
- **Các ca mới đã xác nhận.** Cửa sắt bắt đầu mở, đóng ở tick `4`, mở lại ở `85`. Cả hai lượt đi qua ở `98`, trúng đòn đầu ở `108`. Lính theo chủ đi vòng vách `X=0, Z=-6..6` với `0` blink. Cung thủ chọn Vex lơ lửng cao hơn `5` block ở tick `1` và bắn trúng ở `10`. Khi điểm đáp quanh chủ phủ magma, cả hai lượt đợi ô `(7, 99, 0)` đổi thành đá ở tick `115`, rồi blink đúng một lần ở `116`, cách chủ `2.0` block và giữ `20 HP`. [Ca cửa sắt, theo chủ và cung thủ](../e2e_test/reports/squad-pathing-20261229-123735-873852/trace.jsonl), [ca đáp an toàn](../e2e_test/reports/squad-pathing-20261229-124101-102106/trace.jsonl).
- **Cửa gỗ ở chân bậc xuống vẫn đi thiếu ổn định.** NPC `(-5.5, 101, 0.5)` theo chủ mô phỏng `(7.5, 100, 0.5)`. Vách ở `X=0`, chừa `Z=0, Y=100..103`, cửa gỗ đặt ở `(0, 100, 0)`. Cả hai lượt mở cửa ở tick `9`, có lúc đã sang tới `X=4.733` ở tick `60` rồi quay lại mép bậc `X=-0.3` ở `100`. Lượt 1 băng qua đúng cao độ ở tick `148` và đi sát chủ. Lượt 2 kết thúc ở phía xuất phát tại tick `190`. Path nhiều lần vẫn báo `canReach=true`. Đối chứng cùng địa hình bỏ cửa, cả hai lượt đi qua ở tick `25` với `0` blink. Điểm rà là hỗ trợ qua cửa ở `SquadPathing.java:231–248` và nhánh follow ở `SquadTactics.java:246–251`. [Kết quả đối chứng](../e2e_test/reports/squad-pathing-20261229-124101-102106/results.json), [trace tọa độ](../e2e_test/reports/squad-pathing-20261229-124101-102106/trace.jsonl).
- **Kết quả thô và phạm vi còn mở.** Lượt bổ sung đầu có `24 PASS / 2 FAIL`, mã thoát `1`, với hai FAIL ở fixture xuống bậc có trần đá ngay `Y=102`. Lượt đối chứng đã nâng khoảng trống lên `Y=103`, có `9 PASS / 1 FAIL`, mã thoát `1`. Đã dọn world và script tạm ở cả ba lượt. Còn thiếu ca tuyển lính qua roster trên client GUI, chủ và quái di chuyển tự nhiên, và kiểm tra NPC sau khi chunk unload, relog hoặc đổi dimension.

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
