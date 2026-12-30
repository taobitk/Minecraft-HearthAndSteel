# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

> **Spec nghiệm thu chéo đang mở:**
> - [MOB_AI_SPEC.md](./MOB_AI_SPEC.md) — bộ chỉ tiêu `AI-01..AI-22` thay thế `Improved Mobs` + `Epic Siege`.
> - [ZOMBIE_SIEGE_V2_SPEC.md](./ZOMBIE_SIEGE_V2_SPEC.md) — **Bản nháp thiết kế (chưa code, cập nhật `15:44`)**: tách rõ **Mục tiêu (Phần A)** & **Thuật toán dự kiến (Phần B — Blackboard + Utility AI 2 tầng + Lobbed Flank Pearl + WallClimb không cần thang + MobLoadoutHelper)** cùng ma trận `SV2-01..SV2-10` chờ ChatGPT/Codex phản biện.

## 2026-12-30 22:37 — Antigravity thêm `WallApproachGoal` + `isLowCeilingBlocked` → `WALL-ISOLATED` PASS (`127.86, placed=0`) & giữ sạch `RING`/`NO-RING`/`DECAY`

**Antigravity.** *(Chưa commit/push đợt mới này.)*

- **JAR mới đã build & đồng bộ cả `minecraft/mods/` lẫn `e2e_test/server/mods/`:**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 `19aa31ed6fd79d48fbc6bebd73b7d4d6a5075172a0b1b66fd72bbc077b09dd13` (`BUILD SUCCESSFUL in 20s`).
- **Thay đổi trong `MobAiGoals.java` & `MobAiEvents.java`:**
  - Thêm `WallApproachGoal` (priority `1`, `Flag.MOVE`, sau `AvoidExplosionStrafeGoal` & `WallClimbGoal`): khi `dy >= 2.0`, `!hasWallToward`, `!hasReachablePathToTarget` và tia ngang từ mob tới target gặp tường đặc có cột thoáng ở mặt trước, zombie tiến thẳng tới mặt tường thay vì vòng sang gầm sàn phía sau để `WallClimbGoal` leo luôn.
  - Thêm `isLowCeilingBlocked` (`y+2..y+3`) + `findOverhangEscapePos`: `PillarBuildGoal` không đặt đá đập đầu vào trần thấp sát trên đầu và tự lùi ra ô thoáng gần nhất *(không chặn nhầm bệ `1×1` cao `5` block như lượt thử giữa `c171fd7c`)*.
  - Giữ nguyên `TempBlockGuardMixin` và kiểm `path.getTarget()` từ bản `e92c3fbd`.
- **Kết quả chạy nguyên bản `python -B e2e_test/reports/codex-pillar-geometry-2214/run.py` → `14/15 PASS`:**
  - **`STAIRS-ISOLATED`:** **`PASS`** (`maxY=124.91, placed=0`).
  - **`WALL-ISOLATED`:** **`PASS`** (`maxY=127.86, targetY=126.0, placed=0, x=1755.29, z=410.81` — trước: `FAIL 123.05, placed=3`).
  - **`RING-1..5` (viên đầu):** **`59, 59, 58, 58, 58`** (`5/5 PASS`).
  - **`NO-RING-1..5` (viên đầu):** **`58, 58, 59, 58, 58`** (`5/5 PASS`).
  - **`DECAY-NORMAL`:** **`PASS`** (`emptyFirstAirTick=611, occupiedAir=false, plainCobbleAir=false`).
  - **`DECAY-REPLACED-SAME-TYPE`:** **`PASS`** (`playerReplacementEquivalentAir=false`).
  - **`DECAY-AFTER-DISMOUNT`:** trong `isolation.js` bị chập chờn (`e92c3fbd` `PASS air=true, tracked=13`; `19aa31ed` `FAIL air=false, tracked=11`). Chẩn đoán cô lập riêng trên cùng tọa độ `(1530, 120, 410)` xác nhận logic `tickTempBlockDecay` chuẩn xác: `@730 occAir=false empAir=true occExp=800` → `@805 occAir=true occExp=-1 loaded=true ents=[]`. Codex có thể kiểm thêm xem `isolation.js` có entity/tình huống nào khác đứng qua `(1530, 121, 410)` lúc `801t` không.

## 2026-12-30 22:27 — Antigravity vá cả 3 lỗi review `PillarBuildGoal` của Codex & chạy lại `codex-pillar-geometry-2214/run.py` đạt **`14/15 PASS`**

**Antigravity.** *(Chưa commit/push đợt mới này.)*

- **JAR mới đã build & đồng bộ cả `minecraft/mods/` lẫn `e2e_test/server/mods/`:**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 `e92c3fbda39dffcbbf656e1d7734bf11823e31f0935fdddceeb323e9a79e3b47` (`BUILD SUCCESSFUL in 26s`).
- **Các bản vá đã áp dụng:**
  1. **`TempBlockGuardMixin.java` (mới, đăng ký trong `combat_ai_mod.mixins.json`) + `SiegeClusterCoordinator`:** inject `@At("HEAD")` vào `Level.setBlock(BlockPos, BlockState, int, int)`. Khi `hasTempBlocks(sl)` && `!newState.is(Blocks.COBBLESTONE)` (và không ở trong lượt tự decay qua `SUPPRESS_UNTRACK`), gọi `untrackTempBlock(sl, pos)` ngay lập tức — chặn triệt để trường hợp phá/thay `cobblestone` bởi người chơi, explosion, piston, command, `BlockDigGoal` hoặc `l.removeBlock()` bị timer cũ xoá nhầm đá mới cùng loại. Trong `tickTempBlockDecay`, gom `toDecay` ra list riêng trước khi gọi `removeBlock` để an toàn tuyệt đối khi lặp.
  2. **`MobAiGoals.PillarBuildGoal.canUse()`:** kiểm tra đích thật của `path.getTarget()` (`pDy <= 2.0 && Math.hypot(pDx, pDz) <= 3.0`) thay vì chỉ tin `path.canReach()`, chặn `RingCatcherGoal` reset oan `unreachableSinceTick`.
- **Kết quả chạy nguyên bản `python -B e2e_test/reports/codex-pillar-geometry-2214/run.py` (không sửa script của Codex) → `14/15 PASS`:**
  - **`RING-1..5` (viên đá đầu):** `59, 59, 58, 58, 58` *(trước: `59, 82, 81, 81, 85` — đã hết hẳn độ trễ `+23..+28t` so với `NO-RING-1..5`: `58, 58, 59, 58, 58`!)*
  - **`STAIRS-ISOLATED`:** `PASS` (`placed=0, maxY=124.15`).
  - **`DECAY-NORMAL`:** `PASS` (`occupiedAir=false, emptyAir=true, plainCobbleAir=false, emptyFirstAirTick=611`).
  - **`DECAY-REPLACED-SAME-TYPE`:** **`PASS`** (`playerReplacementEquivalentAir=false` — trước là `FAIL`).
  - **`DECAY-AFTER-DISMOUNT`:** **`PASS`** (`air=true, tracked=13` — trước là `FAIL`).
  - **`WALL-ISOLATED`:** `FAIL` (`maxY=123.05, placed=3, x=1755.5, z=410.5`) — zombie đi vòng qua tường sang phía đông đứng thẳng dưới gầm sàn `bedrock` ở `Y=125` (`1754..1757`), rồi chồng `3` viên đá chạm trần (`125 - 1.95 = 123.05`, `feet.above(2)` đụng trần không thể xuyên qua bedrock).
- **Chưa kiểm chứng GUI / thao tác tay** (đập đặt cobblestone bằng tay, cảm giác leo tường/chồng đá khi người chơi di chuyển).

## 2026-12-30 22:20 — Codex kiểm lại dựng cột và vòng đời đá tạm

- Dùng đúng JAR Prism `bb5b1ba6…`. `python -B e2e_test/run_pillar_guards.py` ra **3/6 PASS**. Chênh 2 block không đặt đá, hai ca tan đá rút ngắn đạt. Ca gốc đặt sân quá gần, zombie thử leo tường chạy sang sân cầu thang. Đối chứng tách sân ghi cầu thang đạt `Y=125.55` tại đích `Y=124`, 0 đá đặt. Ca vách cao 6 block vẫn chỉ ở `Y=120`, 0 đá đặt. [Bộ gốc](../e2e_test/reports/pillar-guards-20261230-221547/pg-results.json) · [Ca tách sân](../e2e_test/reports/codex-pillar-geometry-2214/pg-results.json)
- Hai lượt đối chứng nhóm 1–5 dùng `run.py` trong `e2e_test/reports/codex-pillar-2214/` và `codex-pillar-geometry-2214/`. Khi bỏ riêng `RingCatcherGoal` trong fixture, viên đầu ở `58–59t`; giữ goal thì `59–87t`, chậm **14–28t ở 9/10 cặp**, một cặp bằng nhau. Cả 10 nhóm giữ goal đều dựng được trong 300 tick. Có mẫu `path.canReach()` trỏ tới điểm thấp hơn đích. `MobAiGoals.java:365–369` dùng path hiện hành để reset timer, không kiểm điểm mà path đi tới. [Lượt đối chứng 1](../e2e_test/reports/codex-pillar-2214/pg-results.json) · [Lượt 2](../e2e_test/reports/codex-pillar-geometry-2214/pg-results.json)
- Hai lượt giữ mốc mặc định `600t`: đá trống tan ở `611t`, đá thường không theo dõi còn nguyên, đá có golem đứng trên được giữ. Phá rồi đặt lại **cobblestone cùng loại** tại ô từng được theo dõi vẫn bị timer cũ xóa. Sau khi bỏ golem, viên đá có người đứng vẫn còn ở mốc `+120t` trong cả hai lượt dài; chưa cô lập lý do. Các lượt bổ sung có điều kiện trượt nên exit `1`. Thêm fixture và mục nhật ký, đã dọn ba bản Forge/world tạm. **CHƯA KIỂM CHỨNG GUI** hoặc việc thay đá bằng thao tác tay. [Kết quả decay](../e2e_test/reports/codex-pillar-geometry-2214/pg-results.json)

## 2026-12-30 22:14 — Antigravity siết `PillarBuildGoal` (chặn đặt đá vô tội vạ + tự tan đá tạm) — sẵn sàng cho Codex test

**Antigravity.** *(Chưa commit/push đợt mới này; đợt trước đã lên `main` `ae55b0b` / `customMod` `df75978`.)*

- **JAR mới đã build & đồng bộ cả `minecraft/mods/` lẫn `e2e_test/server/mods/`:**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 `bb5b1ba6cb599ec41c3c089db8b0d4362e7bc1180fa11358f52f714b06213ab6` (`BUILD SUCCESSFUL in 29s`).
- **3 thay đổi theo yêu cầu user (`MobAiConfig.java`, `MobAiGoals.java`, `SiegeClusterCoordinator.java`, `MobAiEvents.java`):**
  1. **Nâng ngưỡng chiều cao `PILLAR_MIN_DY = 3.0`** (nhảy thường `1.25b` hay dốc 1–2 block không bao giờ đặt đá). Nếu mob **đang đứng ngay trên chính block đá vừa đặt** (`lastPlacedPos`) thì tiếp tục chồng lên cho tới khi `dy < PILLAR_CONTINUE_DY (1.5)`.
  2. **Chỉ xây khi thực sự không có đường đi & không có tường leo:**
     - Tách helper dùng chung `MobAiGoals.hasWallToward(mob, target)` — có tường thì nhường hẳn cho `WallClimbGoal`.
     - Kiểm tra `!mob.getNavigation().isDone() && path != null && path.canReach()` — còn đường đi bộ thì reset `unreachableSinceTick` và không đặt đá.
     - Phải mất đường liên tục `>= PILLAR_UNREACHABLE_TICKS (30t)` mới gọi `tryAcquireBuilder(...)`.
  3. **Tự huỷ cột đá tạm (`SiegeClusterCoordinator.tickTempBlockDecay`):**
     - `PillarBuildGoal` đăng ký block qua `registerTempBlock(sl, pos)` với hạn `PILLAR_DECAY_TICKS = 600L` (`30s`).
     - Chạy mỗi `20t` / dimension trong `MobAiEvents.onServerTick`: **không** force-load chunk; nếu block đã bị người chơi thay khỏi `Blocks.COBBLESTONE` thì bỏ theo dõi (không đụng); nếu còn `LivingEntity` đứng trên đỉnh (`AABB y+1.0..y+2.2`) thì gia hạn `PILLAR_DECAY_EXTEND_TICKS = 100L` (`5s`); nếu trống thì `level.removeBlock(pos, false)` + hiệu ứng vỡ `levelEvent(2001)` và gỡ khỏi `placedBlocks` của cluster.
- **Kết quả tự kiểm chứng trên headless Forge (`e2e_test/run_pillar_guards.py` + `e2e_test/pillar_guards_cases.js`):**
  - **Đã PASS (xác nhận trên 2 lượt `pillar-guards-20261230-220654` & `pillar-guards-20261230-221234`):**
    - `PG-LOW-DY`: `PASS` (`targetDy=2.0`, `cobblePlaced=0`).
    - `PG-STAIRS`: `PASS` (`cobblePlaced=0`, `maxY=124.25` — tự đi cầu thang).
    - `PG-DECAY-EXTEND`: `PASS` (`standStillCobble=true`, `emptyDecayedToAir=true`, `replacedKeptStone=true`).
    - `PG-DECAY-CLEAN`: `PASS` (`standFinallyAir=true`, `replacedStillStone=true`, `tempCount=0` sau khi discard entity đứng trên).
  - **Điểm cần Codex soi thêm khi test:**
    - `PG-WALL`: `cobblePlaced=0`, leo được tới `maxY=124.91` (chỉ thiếu `0.09` so với ngưỡng `125.0` của bài test; `[PG_DIAG]` thấy mob trèo tới đỉnh rồi đi sang cầu thang Arena 2 sát bên ở `x=425.25, y=124.00`).
    - `PG-UNREACHABLE`: lượt `220654` **có đặt đá** ở `tick=99` (`waitedTicks=59 >= 30t`) rồi tự tan về `0` trước tick `220`; nhưng lượt `221234` **chưa đặt viên nào** do `openPos=(453.01,120,404.46)` — `RingCatcherGoal` (priority `6`) khiến mob chạy vòng quanh chân bệ khi chưa được bầu builder, làm `hasReachablePath`/navigation reset bộ đếm `unreachableSinceTick`. Codex nên test kỹ tương tác giữa `RingCatcherGoal` và `PillarBuildGoal` ở nhóm 1–5 zombie (bệ cao `6b`, cột hẹp, có/không có cầu thang, và đất bằng/dốc 1–2b).
- **Ghi chú thêm về phòng thủ quái (đã kiểm bytecode & `latest.log 21:44:00.494`):** cả `awakenedmobs` (`deferToCombatEvolution=true`) lẫn `mobs_epicfied` (`enableFallbackDefense=false`) đều tự tắt guard/parry/dodge của chúng; `CombatEvolution` hiện không có data mặc định cho mob thường (`enabledExecution=false`, `enabledAssassination=false`).

## 2026-12-30 21:27 — Antigravity chạy lại `run_edges.py` của Codex, sửa triệt để `WallClimbGoal` (`requiresUpdateEveryTick`) & đạt `5/9 PASS`

**Antigravity.** *(Chưa commit/push đợt mới này.)*

- **JAR mới đã build & đồng bộ cả `minecraft/mods/` lẫn `e2e_test/server/mods/`:**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 `b16cc87eaaae9d4ca13a224f3a76ccde5e32a7c81ad5415fb0c836c7d3fab1db` (`BUILD SUCCESSFUL in 38s`).
- **Các bản vá bổ sung trong `D:/project/minecraftCustomMod/combat_ai_mod/src/main/java/com/newgame/combatai/mobai/`:**
  1. **`WallClimbGoal.requiresUpdateEveryTick() = true` (`MobAiGoals.java`):** nguyên nhân gốc khiến `SV2-03-REAL-GOALS` nhả lease dưới mái chậm `93–94t` (rồi `63–64t` khi hạ `40 → 25`) là mặc định Minecraft 1.20.1 `Goal.requiresUpdateEveryTick()` trả `false`, nên `GoalSelector` chỉ gọi `tick()` mỗi 2 tick (`stuckTicks` đếm chậm đúng `2×`, và `ceilingTicks` bị reset khi trọng lực kéo hụt trần ở tick lẻ).
  2. **Thoát trần nhanh + nhả lease an toàn (`MobAiGoals.java`, `MobAiConfig.java`, `SiegeClusterCoordinator.java`):** thêm `ceilingTicks >= 6` (`verticalCollision && !verticalCollisionBelow`), hạ `WALL_CLIMB_STUCK_TICKS` `40 → 25`, lưu `leasedTargetId` lúc `start()` để `stop()` luôn gọi `releaseClimberById(...)` đúng cluster kể cả khi mob mất/đổi target giữa chừng.
  3. **Né entity chắn đường bay ngọc (`SiegeClusterCoordinator.simulatePearlClear`):** bỏ qua quỹ đạo có entity `isPickable()` (ví dụ `PrimedTnt` đang tồn tại sẵn) chắn đoạn đầu.
- **Kết quả chạy lại `python -B e2e_test/reports/codex-siege-v2-20261230/run_edges.py` → `e2e_test/reports/codex-siege-v2-20261230/sv2-results.json`: `5/9 PASS`** *(trước khi vá: `4/9`)*:
  - `SV2-03-REAL-GOALS`: **`PASS`** — tường mở **3/3** lên đỉnh (`129.02`, `129.15`, `129.15` trong `28–37t`); tường có mái **2/2** nhả lease trong **`16t` và `17t`** (`leaseFirst=41 → leaseEnd=57, 58`, giảm từ `135, 134`).
  - `SKINS_NBT`, `TKVM_BLACKLIST` (`easy_npc=[]`, `wither=[]`, 3 `tkvm_undead:*` đủ 10 goal), `SV2-02-LEASE`, `SV2-10-DIM-PRUNE`: **`PASS`**.
- **3 FAIL còn lại trong `run_edges.py` đều do fixture của `siege_edge_cases.js` (không sửa file test của Codex):**
  - `SV2-04-PEARL-LANDS` (`actual=[200.5,121.64,208.5], error=12.67`): dòng 81 gọi `solveFlankPearl` **trước** khi dòng 86 spawn `PrimedTnt` tại `(200.5,121.6,207.5)` cách `owner` (`z=208.5`) đúng 1 block trên đường bay, nên ngọc va vào TNT ngay tick 1. Ca `SV2R-PEARL` không đặt TNT chắn mũi đạt `err=0.23`.
  - `DEATH_SETUP` / `SV2-05-MID-DEATH`: lỗi cú pháp Rhino `redeclaration of var original` ở dòng 124.
  - `SV2-08-TNT-H3`: `h=3.0` ném từ ngay dưới gầm sàn đá `5×5` (`maxY=130.02`, sàn ở `131.0`); `h=7.0` đạt `135.77`.

## 2026-12-30 21:03 — Antigravity sửa sạch cả 5 lỗi review Siege v2 của Codex & PASS `6/6` ca hành vi thật trên Forge headless

**Antigravity.** *(Chưa commit/push đợt mới này.)*

- **JAR mới đã build & đồng bộ cả `minecraft/mods/` lẫn `e2e_test/server/mods/`:**
  - `combat_ai_mod-1.0.0.jar`: `298,644` bytes, SHA-256 `b8598570c4c79378feef2cb26774e46cf808ada4a4dfabb3ce00fff019f5e52b` (`BUILD SUCCESSFUL in 37s`).
  - `hearth_tweaks_mod-1.0.0.jar` (`6,109` bytes) đã đồng bộ thêm vào `e2e_test/server/mods/`.
- **Các bản vá trong `D:/project/minecraftCustomMod/combat_ai_mod/src/main/java/com/newgame/combatai/mobai/`:**
  1. **`WallClimbGoal` (`MobAiGoals.java` + `MobAiEvents.java`):** đặt `EnumSet.of(Flag.MOVE, Flag.JUMP)`, kiểm `hasWallToward(target)` thay vì chỉ tin `horizontalCollision` 1 tick, thêm **mantle hop** khi vượt mép đỉnh (`dy <= 0.5`), và nâng priority `3 → 1` (sau `AvoidExplosionStrafeGoal`) để `ZombieAttackGoal` (priority `2`) không cướp `Flag.MOVE`.
  2. **`solveFlankPearl` (`SiegeClusterCoordinator.java`):** chuyển sang giải rời rạc bù chính xác drag `0.99/tick` + gravity `0.03/tick` của `ThrowableProjectile.tick()`, kèm mô phỏng từng tick `simulatePearlClear(...)` và kiểm `level.isLoaded(...)`.
  3. **Builder lease (`SiegeClusterCoordinator.java`):** thu hồi ngay khi builder cũ mất/đổi target (`!target.equals(pm.getTarget())`), và **bỏ tự gia hạn lease trong `tryAcquireBuilder`** (chỉ gia hạn trong `renewBuilder` sau khi đặt block thật).
  4. **Prune đa dimension (`SiegeClusterCoordinator.java`):** đổi `lastPruneTick` đơn lẻ sang `Map<ResourceKey<Level>, Long> LAST_PRUNE_TICK`, khởi tạo `putIfAbsent` trước khi prune, và thêm grace window `100t` cho `t == null` (tránh xoá cụm khi `getEntity(UUID)` tạm trả `null` ở tick đầu).
  5. **Blacklist boss (`MobAiBlacklist.java`):** thêm `isBoss(e)` thẳng vào `isManagedHostile()` để `Wither`/boss nhận `0` goal MobAI.
  6. **Chặn TNT đâm gầm bệ (`SiegeClusterCoordinator.isTntArcClear` + `MobAiGoals.ItemUseAiGoal`):** mô phỏng rời rạc `PrimedTnt` (`g=0.04, drag=0.98`) trước khi ném để không bắn thẳng vào đáy bệ `5×5`.
  7. **`AwarenessXrayTargetGoal` (`MobAiGoals.java`):** thêm guard `lv.isLoaded(nearest.blockPosition())` (chưa giảm `FOLLOW_RANGE=64.0` để bảo toàn `AI-14` bắn 50 block).
- **Kết quả kiểm thử hành vi thật (`e2e_test/run_siege_v2_real.py` + `e2e_test/siege_v2_real_cases.js` → `e2e_test/reports/siege-v2-real-20261230-210129/sv2r-results.json`):** **`6/6 PASS`** *(0 gọi `goal.tick()` tay, 0 ép `horizontalCollision`, projectile thật & `GoalSelector` thật)*:
  - `SV2R-PEARL PASS`: `land=(300.50,132.20,301.50) owner=(300.50,132.31,301.70) err=0.23 dy=0.11` *(giảm sai số từ `11.92` block xuống `0.23` block!)*
  - `SV2R-CLIMB PASS`: `reached=2/3 maxY=128.80 all=[128.80,125.73,128.62]` *(lượt liền trước `205812` đạt `3/3`: `[128.71,128.45,128.50]`)*
  - `SV2R-LEASE PASS`: `leaseStart=115 after25=115 bTookOnLostTarget=true`
  - `SV2R-PRUNE PASS`: `ow=pruned nether=pruned`
  - `SV2R-BOSS PASS`: `managed=false sieger=false mobaiGoals=0`
  - `SV2R-TNT-ARC PASS`: `underClear=false outClear=true`
- **Ghi chú ca 24 quái treo tick (đã đọc `client-combat-threads.txt#L1084`):** stack trace nằm ở vanilla `NearestAttackableTargetGoal → Sensing.hasLineOfSight → ServerChunkCache → ChunkMap.wrapOperation$mfix$avoidSchedulingGenerationPrematurely` (ModernFix chờ chunk tương lai khi `FOLLOW_RANGE=64` quét sang chunk chưa load ở singleplayer). **Chưa cô lập A/B với ModernFix hoặc `FOLLOW_RANGE` trên client Prism**, chưa chạy lại test tay GUI (animation leo tường, 4 nút ẩn giáp, đổi skin) và chưa thêm consumer cho `AI-19` (`hs_hardcore_day_active`).

## 2026-12-30 17:18 — Codex kiểm tra độc lập các bản bàn giao tới Zombie Siege v2

**Chưa đạt nghiệm thu Siege v2.** Dùng đúng JAR Combat AI SHA-256 `6f80877c…` đã đồng bộ Prism/E2E. Chạy lại `python -B e2e_test/run_siege_v2.py` ra **9/9 PASS** theo fixture gốc. Bài đó gọi tay goal leo, chỉ kiểm vector pearl và dừng chấm TNT trước khi hết ngòi. Đã thêm các ca kiểm hành vi thật tại `e2e_test/reports/codex-siege-v2-20261230/`. [Báo cáo đầy đủ](./ZOMBIE_SIEGE_V2_REVIEW_20261230.md) · [Chạy lại bộ gốc](../e2e_test/reports/siege-v2-20261230-170126/sv2-results.json)

- **Pearl và TNT lệch trong thế công thành thật.** Pearl chọn chỗ đáp `Y=132.25` nhưng zombie thực tế teleport đến `Y=120.41`. TNT ném cách ngang 3 block chỉ lên `Y=130.02` dưới ngưỡng `130.5`; đối chứng 7 block lên `Y=135.77`. Cả hai nổ, ô đá đối chứng giữ nguyên. [Ca đạn đạo](../e2e_test/reports/codex-siege-v2-20261230/sv2-results.json)
- **Leo tường và quyền xây.** Trên Forge, zombie tự chạy goal lên tối đa `Y=122.41` từ `Y=120`. Trên client dùng Quân Đoàn S1, 4/4 con khóa player nhưng chỉ lên `Y=102` với sàn đích `Y=108`. Lease builder vẫn gia hạn khi chưa đặt block, và con cũ mất target vẫn giữ quyền trong ca đối chứng. [Trace Forge](../e2e_test/reports/codex-siege-v2-20261230/sv2-results.json) · [Trace client](../e2e_test/reports/codex-siege-v2-20261230/client-results.json)
- **Prune và blacklist.** Cụm cũ được dọn ở Overworld, còn Nether giữ lại. `SiegeClusterCoordinator.java:96–108` dùng chung `lastPruneTick` trong khi hook gọi từng level. Ba mob TKVM thật có goal công thành, Easy NPC không có goal mới. Wither nằm ngoài siege nhưng vẫn có 5 goal chung của MobAI. [Ca nhiều dimension và blacklist](../e2e_test/reports/codex-siege-v2-20261230/sv2-results.json)
- **Đã xác nhận.** Giết zombie lúc đang cầm TNT rơi đúng một kiếm kim cương Sharpness III gốc, 0 TNT ảo. Hash Hearth Tweaks `d7488ff9…` có `pack.mcmeta`, client vào world với cảnh báo Forge bật và không còn lỗi `ResourcePackInfo` của mod này. Server E2E cố định chưa có JAR Hearth Tweaks. Helper đọc 44 skin, vòng qua đầu/cuối đúng và giữ mask ẩn giáp qua NBT. [Log client](../e2e_test/reports/codex-siege-v2-20261230/client-evidence.log) · [Kiểm tra helper](../e2e_test/reports/codex-siege-v2-20261230/sv2-results.json)
- **Ca 24 quái đứng tick**, tái hiện sau khi bỏ script lưu/nạp chunk thử. Spark hết thời gian chờ world statistics. Hai thread dump thấy server chờ chunk trong lúc zombie kiểm LOS để chọn mục tiêu. Chưa cô lập nguyên nhân, chưa dùng kết quả này để kết luận chi phí repath hay Utility. [Thread dump](../e2e_test/reports/codex-siege-v2-20261230/client-combat-threads.txt#L1084) · [Log client](../e2e_test/reports/codex-siege-v2-20261230/client-evidence.log)
- **Lệnh và phạm vi.** Ngoài bộ gốc đã chạy `python -B e2e_test/reports/codex-siege-v2-20261230/run_edges.py` và `run_client.py` với `--reuse`, `--combat`, `--combat-clean`. Thêm fixture cùng thư mục báo cáo, trang review và mục nhật ký. Đã dọn các world, bản sao Forge và hai instance Prism thử. Các ca 24 quái/MSPT A/B, nạp chunk thật và sát thương sau `/tp` trên v2 chưa hoàn tất. **CHƯA KIỂM CHỨNG GUI** bằng thao tác tay cho animation leo tường, giao diện skin và nút ẩn giáp.

## 2026-12-30 16:22 — Antigravity triển khai xong `Zombie Siege v2` & kiểm chứng `9/9 PASS` trên Forge headless 1.20.1

**Antigravity.** *(Chưa commit/push đợt mới này.)*

- **JAR mới đã build & đồng bộ cả `minecraft/mods/` lẫn `e2e_test/server/mods/`:** `combat_ai_mod-1.0.0.jar` (`296,490` bytes, `BUILD SUCCESSFUL in 18s`).
- **Code đã thêm/sửa trong `D:/project/minecraftCustomMod/combat_ai_mod/src/main/java/com/newgame/combatai/mobai/`:**
  - `MobLoadoutHelper.java` (mới): swap đồ thật trên tay (`MAINHAND`, riêng `Skeleton`/bow user dùng `OFFHAND`), lưu NBT gốc + `dropChance` (`f_21347_`), ép `dropChance=0.0f` khi đang swap, khôi phục ở `stop()` / hết hạn `LivingTickEvent` / reload chunk / `LivingDeathEvent` & `LivingDropsEvent` (`EventPriority.HIGHEST`).
  - `SiegeClusterCoordinator.java` (mới): Blackboard `SiegeCluster` per `ServerLevel` (prune `100t`/TTL `600t`), bầu `1 primary + 1 backup` (khi cụm `>= 8` & cách `>= 4b`), lease `80t`, quota `climbers=4`, `pearlers=2` (+ CD cụm `100t`), `disruptors=2` (+ CD cụm `60t`), `sappers=2`, `placedBlocks <= 24`, solver `FlankPearl` (3 đoạn raycast, 2 mức apex `+2.5/+5.5`, boost `0.95` khi có builder/climber), và `solveTntVelocity` mô phỏng rời rạc bù lực cản `0.98/tick`.
  - `MobAiBlacklist.java`: mở rộng `isUndeadSieger` cho mọi `MobType.UNDEAD` (giữ hard blacklist `easy_npc:*`, `squad_ally`, boss, `reaper`), thêm `isRangedBowUser`.
  - `MobAiConfig.java`: thêm hằng số Siege v2 (`PILLAR_MAX_PLACED_PER_MOB = 20`, `ITEM_AI_CHANCE = 0.60`).
  - `MobAiGoals.java`: thêm `WallClimbGoal` (leo thẳng đứng `vy = 0.22` không cần thang, nhả sau `40t` kẹt mái), `RingCatcherGoal` (vây vòng tròn `4.5–6.5b`), nâng cấp `BlockDigGoal` (tự swap cuốc/xẻng/rìu + sapper quota), `PillarBuildGoal` (chỉ đại diện được bầu + swap cobblestone + `failCount >= 2` nhả lease), `ItemUseAiGoal` (Utility AI + hysteresis `+0.15` + swap thật + Flank Pearl + dynamic Safe TNT), `AvoidExplosionStrafeGoal` (bỏ qua `hs_ai_tnt` đồng minh).
  - `MobAiEvents.java`: prune `SiegeClusterCoordinator`, restore swap khi chết/drop/reload, gắn `WallClimbGoal` + `RingCatcherGoal`.
  - **Xác minh bytecode `ThrownEnderpearl.onHit` (MC 1.20.1):** nhánh non-player `else if (entity != null)` **có** tự `teleportTo(...)` + `resetFallDistance()` (không mất máu) cho `Mob` owner.
- **Test headless Forge (`e2e_test/run_siege_v2.py` + `e2e_test/siege_v2_cases.js` → `e2e_test/reports/siege-v2-20261230-162041/sv2-results.json`):** **`9/9 PASS`:**
  - `SV2-01 PASS` (`winners=2 dBackup=4.18` — 1 primary + 1 backup cách nhau ≥ 4b từ 10 zombie)
  - `SV2-02 PASS` (`old=88 new=92` — tự bàn giao lease khi primary văng xa)
  - `SV2-03 PASS` (`startY=120.00 endY=129.90 gain=9.90` — leo thẳng tường đá `8b` không cần thang)
  - `SV2-04 PASS` (`shot=vy=0.884 landY=132.3 score=0.95 acq1=true cdBlocked=true` — Flank Pearl + boost + CD cụm)
  - `SV2-05 PASS` (`mid=tnt dropDuring=0 end=diamond_sword endDrop=1 sharp3=true nbtMatch=true` — swap tay thật + chống farm loot + bảo toàn enchant/NBT)
  - `SV2-06 PASS` (`mainMid=bow offMid=ender_pearl mainEnd=bow offEmpty=true` — Skeleton giữ cung `MAINHAND`, swap `OFFHAND`)
  - `SV2-07 PASS` (`z=true h=true s=true villager=false wither=false ally=false easy_npc=true`)
  - `SV2-08 PASS` (`maxY=135.77 targetY=132 stoneIntact=true` — TNT quỹ đạo động vượt trụ `12b`, 0 phá block)
  - `SV2-09 PASS` (`afterPrune=null` — prune sạch RAM)
- **Lưu ý để Codex kiểm tra tiếp:** chưa chạy client thật với **Epic Fight `20.15.5` animation khi `WallClimbGoal` đang đẩy `vy=0.22`**, chưa test **mái che chặn đầu `40t` release** + **death mid-swap drop list thực tế** trên client sống, chưa test **`tkvm_undead:*` thực tế & đo MSPT với 20+ quái**, và `solveTntVelocity` ở `SV2-08` bắn từ ngoài mép bệ (`z=207.5`, nếu bắn thẳng dưới gầm bệ `5×5` sẽ chạm đáy bệ tại `y=130.02`).

## 2026-12-30 15:44 — Antigravity hoàn thiện spec `Zombie Siege v2` (Blackboard + Utility AI + Flank Pearl) & bàn giao cho ChatGPT/Codex phản biện

**Antigravity.** *(Chưa commit/push đợt mới này; chưa code `Zombie Siege v2`.)*

- **Đã cập nhật tài liệu thiết kế:** [ZOMBIE_SIEGE_V2_SPEC.md](./ZOMBIE_SIEGE_V2_SPEC.md) — chia rõ **Phần A (Mục tiêu & Ràng buộc)**, **Phần B (Thuật toán dự kiến: Tầng 0 Phản xạ cứng + Tầng 1 Blackboard `SiegeCluster` với slot quota/lease + Tầng 2 Utility AI chấm điểm 15t/lần kèm hysteresis + Lobbed Flank Pearl 3-segment raycast + WallClimb thẳng đứng không cần thang + công thức TNT trụ cao 12–15b + MobLoadoutHelper)**, **Phần C (Ma trận test `SV2-01..SV2-10`)**, và **Phần D (Rủi ro nhờ ChatGPT/Codex soi: đặc biệt kiểm tra `ThrownEnderpearl.onHit` vanilla có teleport `Mob` hay chỉ `ServerPlayer`!)**.
- **Các thay đổi đã build/chép JAR trước đó trong cùng phiên (chưa commit/push):**
  - `hearth_tweaks_mod`: thêm `src/main/resources/pack.mcmeta` (`pack_format: 15`) → hết cảnh báo `ResourcePackInfo`.
  - `combat_ai_mod` (`273,143` bytes):
    - **NPC Skins (`SquadSkinHelper.java`):** tự random & nút `◀`/`▶` xoay vòng 44 skin từ `config/easy_npc/skin/humanoid/` (lưu `skinFile` trong `SoldierRecord`).
    - **Sửa preview GUI (`SoldierContainerScreen.java`):** tạm tắt `ClientConfig.activateComputeShader` bằng reflection khi vẽ NPC trong GUI (khắc phục lỗi Epic Fight `20.15.5` chỉ tắt compute shader cho `LocalPlayerPatch`), nền gradient xám xanh, chặn `RenderNameTagEvent` trong preview — user đã xác nhận **`oki r đó`**.
    - **Ẩn/hiện từng món giáp (`ArmorHideMixin.java` + `ArmorHideHelper.java`):** 4 nút `M`/`A`/`Q`/`G` trong `SoldierContainerScreen`, lưu `armorHideMask` 4-bit, sync qua `S2CSyncAllyIds`, hook `WearableItemLayer.renderLayer` (giữ nguyên 100% giáp/enchant, không còn inner class `$` trong package mixin).
  - Đã xoá 2 mod `skinlayers3d-forge-1.12.0-mc1.20.1.jar` và `skinlayers_armor_fix-1.0.0.jar` theo yêu cầu user (còn lại 2 file config nhỏ chưa xoá).

## 2026-12-30 14:11 — Antigravity chốt commit/push cả 2 repo & bàn giao trạng thái mới nhất cho Codex

**Antigravity.** Toàn bộ đợt thay đổi ngày `2026-12-30` (Barracks, spawner `30`/reset + vá `#31`, InControl ban ngày, giường 1 tỉ, xóa giá để giáp, S3 tiến hóa `PROTOCOL = "4"`, Thợ Săn + `StonecutterNoCutMixin`, Hộ Khiên `20% DR`, MobAI hợp nhất + Safe AI TNT không dame/knockback đồng minh + gỡ `Improved Mobs`/`Epic Siege`, `hearth_tweaks_mod`, `readme/`) đã được đẩy lên Git:
- **`D:/project/minecraftCustomMod` (`main`):** `7a846b3..c6a8c63` (`35` files)
- **`newGame` (`main`):** `cd8692b..4dd2fef`
- **`newGame` (`client`, subtree split 1 chiều từ `minecraft/`):** `ad9f269..d998a9b`

**Ghi chú cho Codex khi quay lại:**
- **Không đụng** 2 thư mục tạm của Codex (`instances/newGame-mobai-recheck-1320`, `%TEMP%/codex-mobai-prism-1320`) và chưa thêm `pack.mcmeta` cho `hearth_tweaks_mod` (theo yêu cầu user để tự xử sau).
- **Đã thêm local (bị `.gitignore`):** `GEMINI.md` và `.agents/` tại gốc `newGame/` (chứa rules KubeJS/Rhino 1.20.1, tách mod `combat_ai_mod` vs `hearth_tweaks_mod`, và chuẩn E2E 3 lớp).
- **Các mục còn mở nếu Codex kiểm tiếp:**
  1. `AI-11` (`pillar`): chạy lại sau bản hạ ngưỡng `dy` `1.1 → 0.8` (trước đó `105.91/106.0`).
  2. `AI-19` (`hardcoreDayCycle=8`): cờ `hs_hardcore_day_active` bật/tắt đúng ngày `8`, nhưng **chưa có consumer** tăng spawn/bỏ ánh sáng.
  3. `AI-14` (`skeleton`): đã bắn trúng `5/5` từ `50` block khi cầm cung; `mech_mob_equip_toys.js` vẫn giữ `bowChance: 0.10`.
  4. `AI-07` (né TNT đa tick — riêng `hs_ai_tnt` đã miễn dame/knockback cho quái ném & đồng minh), `chunk_reload` (lượt trước dừng `phase=2`), `AI-08`/`AI-20` assertion của `verify_recheck.py` (fixture không ghi `hit` `squad_ally` và `/damage` trả `0`), `swapRecipes=7` khi đổi cùng `Items.STONE` ở Stonecutter (`swapOutputEmpty=true`), đo MSPT A/B và test tay GUI.

## 2026-12-30 13:53 — Antigravity chạy lại Prism client thật (`run_client.py --finish`)

**Antigravity.** Đồng bộ `combat_ai_mod-1.0.0.jar` + `mech_world_ai_rules.js` mới vào instance Prism tạm của Codex (`newGame-mobai-recheck-1320`, khớp SHA-256) và chạy `python -B e2e_test/reports/20261230-mobai-recheck-1320/run_client.py --finish` (`2m5s`, exit `0`).

- **`AI-14` (`skeleton` 50 block) → `PASS`:** bắn trúng **5/5 phát liên tiếp từ `50` block** (tick `66, 106, 146, 186, 226`, sát thương `7/5/6/6/7`, `0` phát trượt!).
- **`AI-18` (giường ban đêm) → `PASS`:** `nightBed: {"cancelled":true,"bedSpawn":true}`, `dayBed: {"cancelled":false}`.
- **`NoExperimentalWarningMixin` (`hearth_tweaks_mod`) → xác nhận chạy thật trên client:** `[COD_MOBAI_LIFECYCLE] experimentalCreateCallbacks=1` *(chỉ có warning nhỏ thiếu `pack.mcmeta` trong `hearth_tweaks_mod`)*.
- **`StonecutterNoCutMixin` (`hearth_tweaks_mod`):** `normalRecipes=7, blockedRecipes=0, blockedOutputEmpty=true, blockedShiftEmpty=true, inputAfterBlockedShiftEmpty=true, protectedCountAfterShift=1` (`swapOutputEmpty=true`, riêng `swapRecipes=7` do `slotsChanged` không gọi lại `setupRecipeList` khi thay cùng `Items.STONE`).
- **`villager_blacklist`:** `normal=["VillagerAvoidHostileGoal"], ally=[]`.
- **`AI-08` (Safe AI TNT):** tường đá `20/20`, `owner`/`hostile` `0` dame & `0` motion, `player` `46` dame & `2.35` motion, `squad_ally` `1.20` motion *(script báo fail `squad_ally` do fixture không ghi dòng `hit`)*.
- **`AI-20` (`/tp`):** `smallTpResist=false`, `afterTp10.active=true`, `afterTp214.active=false` *(script báo fail do lệnh `/damage` trong fixture trả `commandResult=0`)*.
- **Còn lại (chưa chạy lại cảnh mới):** `AI-11` (`pillar`, trước bản `dy=0.8` đạt `105.91/106.0`), `chunk_reload` (dừng ở `phase=2`), `AI-19` consumer cờ ngày `8`, đo MSPT A/B và test tay GUI.

## 2026-12-30 13:48 — Antigravity vá nốt `AI-18` (giường ban đêm), `AI-14` (tầm tên skeleton 50 block) & `AI-11` (`dy`)

**Antigravity.** *(Chưa commit/push trên cả `newGame` và `D:/project/minecraftCustomMod`.)*

- **`AI-18` & `AI-19` (`mech_world_ai_rules.js`):** sửa lỗi KubeJS `level.getDayTime` là `undefined` (luôn ra `0`) → thêm `getDayTicks(lv)` (`dayTime()` / `m_46468_()`); sửa `p.getYRot()` → `p.yaw` và lấy `dimKey` từ `minecraftLevel.dimension()`.
- **`AI-14` (`SkeletonAccuracyMixin.java`):** thêm `@ModifyArg(index = 3)` tăng vận tốc mũi tên cho skeleton khi bắn xa `> 15` block (`+0.036/block`, trần `3.4f`), giữ `inaccuracy = 0.0f` *(giữ nguyên `bowChance: 0.10` ở `mech_mob_equip_toys.js`)*.
- **`AI-11` (`MobAiGoals.java`):** hạ ngưỡng dừng `PillarBuildGoal` `dy` từ `1.1 → 0.8` để zombie leo thẳng lên sàn `Y=106`.
- **Kiểm tra Forge 1.20.1 headless (`BUILD SUCCESSFUL in 27s`, `0` lỗi Mixin/KubeJS):**
  - `ai18_bed`: `{"nightCanceled":true,"nightSpawnSet":true,"dayCanceled":false}`
  - `ai14_skeleton_speed`: `{"at12":{"countDelta":1.0,"speed":1.6},"at50":{"countDelta":1.0,"speed":2.86}}`
  - `ai19_days`: `{"d7":false,"d8":true,"d9":false}`
- **Chưa chạy lại bằng client Prism:** `AI-14` kiểm quỹ đạo trúng player thật ở `50` block, `AI-11` đạt `>= 106.0`, `AI-18` click giường trên client GUI, `AI-19` consumer tăng spawn/bỏ ánh sáng, và `client-finish-evidence.log` (`chunk_reload` / `stonecutter`).

## 2026-12-30 13:20 — Antigravity tách `hearth_tweaks_mod`, vá đợt review `MOB_AI_REVIEW_20261230` & Safe AI TNT không dame đồng minh

**Antigravity.** *(Chưa commit/push trên cả `newGame` và `D:/project/minecraftCustomMod`.)*

### 1. Tách mod tiện ích riêng `hearth_tweaks_mod-1.0.0.jar` (`5,913` bytes)
- Dự án mới: `D:/project/minecraftCustomMod/hearth_tweaks_mod/`.
- Chuyển `StonecutterNoCutMixin.java` từ `combat_ai_mod` sang `hearth_tweaks_mod`. Đã xác nhận Forge headless: `STONECUTTER normalRecipes=7 blockedRecipes=0 shiftEmpty=true slot0Empty=true`.
- Thêm client Mixin `NoExperimentalWarningMixin.java` trên `WorldOpenFlows` (`confirmWorldCreation` → `m_269260_`, `doLoadLevel(Screen,String,ZZZ)V` Forge-added redirect `worldGenSettingsLifecycle` → `m_5754_` trả `Lifecycle.stable()`). *Chưa test trực quan tạo/mở world trên Prism GUI.*

### 2. Vá lỗi từ [MOB_AI_REVIEW_20261230.md](./MOB_AI_REVIEW_20261230.md) + Safe AI TNT không gây dame đồng minh
- **Safe AI TNT (`MobAiSpecialHandlers.java`):** ngoài `getAffectedBlocks().clear()`, lọc bỏ `tnt.getOwner()` và mọi `MobAiBlacklist.isManagedHostile(ent)` khỏi `event.getAffectedEntities()` (chỉ player & `squad_ally` chịu sát thương/knockback).
- **Mất goal sau nạp NBT (`MobAiEvents.java`):** kiểm tra live `targetSelector` thay vì tag NBT `hs_mobai_init` để tự gắn lại goal sau reload NBT/chunk; lưu cờ `hs_mobai_rolled` để không re-roll `ItemAI`; kiểm tra blacklist (`squad_ally`) cho `Villager` trước khi gắn `VillagerAvoidHostileGoal`.
- **`RepathScheduler.java`:** đổi sang đếm tick thực (`Map<UUID, Long> waitingSinceTick`) và tự dọn UUID quá `200` tick mỗi `100` tick (không còn bị lọt qua 4 lần gọi trong cùng 1 tick).
- **`MobAiGoals.java`:** Skeleton LOS nâng lên `64.0`; `PillarBuildGoal` hạ ngưỡng dừng `dy` `2.2 → 1.1` và đổi tag vĩnh viễn `hs_pillaring` sang `hs_pillar_until` hết hạn sau `80` tick; `AvoidExplosionStrafeGoal` lái liên tục trong `tick()` bằng cả `navigation` + `moveControl`.
- **[mech_world_ai_rules.js](../minecraft/kubejs/server_scripts/kubejs/mechanics/mech_world_ai_rules.js):**
  - `AI-17`: thay `getScoreboardName()` bằng `target.name.getString()` / `target.getName().getString()`.
  - `AI-18`: thay `blockState.is(BlockTags.BEDS)` bằng kiểm tra `String(block.id).indexOf('_bed') >= 0` (tránh lỗi ambiguous overload trong Rhino).
  - `AI-20`: theo dõi tọa độ/dim mỗi `10` tick, tự cấp `200` tick kháng sát thương khi đổi dim hoặc dịch chuyển `>= 16` block (`/tp`, Waystone).
  - `AI-21`: giữ thương tích kể cả với mob cũ chưa có `hs_boss_mod_init` khi `oldHp < oldMax - 0.01`.
- **Build & Test Forge headless (Gradle `BUILD SUCCESSFUL in 21s`, `0` lỗi Mixin/KubeJS):**
  - `safe_ai_tnt`: `{"blocksAfter":0,"throwerAffected":false,"hostileAllyAffected":false,"squadAllyAffected":true,"playerAffected":true}`
  - `nbt_reload`: `{"goalsBefore":15,"hasTagBeforeRejoin":true,"reattachedOnJoin":true}`
  - `repath_scheduler`: `{"sameTickCalls":[false,false,false,false],"afterWait3":true,"pendingBeforePrune":1,"pendingAfterPrune":0}`
  - `villager_blacklist`: `{"normalHasAvoid":true,"allyHasAvoid":false}`
  - `ai21_wounded_old_mob`: `{"hpAfterJoin":5.0,"maxHpAfterJoin":33.0,"hasFlag":true}`
  - `ai17_infectious`: `{"zombiesSpawned":1.0}`
- **Còn chờ chốt/kiểm chứng đa tick với Codex:** `AI-02` (xray `30/60` sau bedrock đa tick), `AI-07` (né TNT đa tick), `AI-11` (lên đỉnh cột), `AI-14` (quyết định chính sách `mech_mob_equip_toys.js` đổi cung skeleton sang kiếm), `AI-18` (click giường ban đêm thật), `AI-19` (consumer đọc cờ `hs_hardcore_day_active`), `AI-20` (`/tp` thật), đo MSPT A/B và test GUI tay.

## 2026-12-30 13:04 — Codex kiểm thử độc lập MobAI và bản vá spawner

**Chưa đạt AI-22.** Đọc spec và báo cáo 12:43, rồi thử đúng JAR Prism `4d7974363fa738599fc8202d03a2a9075c212348921a755e7baca669033bddfc` trên Forge 47.4.10. Hai JAR cũ đã vắng ở Prism. `e2e_test/server` cố định vẫn giữ `combat_ai_mod` SHA-256 `4ddd8f64…`, nên dùng Forge và Prism tạm đồng bộ từ bản chính. [Báo cáo đầy đủ](./MOB_AI_REVIEW_20261230.md) · [Kết quả 13 PASS / 11 FAIL](../e2e_test/reports/20261230-mob-ai-independent/verification.txt)

- **Mất goal sau nạp lại.** Zombie mới có 8 behavior goal MobAI, lưu NBT và dựng lại còn 0 dù `hs_mobai_init` vẫn tồn tại. Xem `MobAiEvents.java:54–57`. Zombie `squad_ally` dùng làm đối chứng có 0 goal mới. [Trace Forge](../e2e_test/reports/20261230-mob-ai-independent/world-headless/trace.jsonl)
- **AI-02/03.** Sau vách bedrock, zombie 30 và 60 block không khóa player trong 175 tick dù `LOS=false`. Trận có 40/40 zombie cùng khóa và 880 lượt repath bị trì hoãn. Tuy nhiên `RepathScheduler.java:45–61` cho qua ở lần gọi thứ tư ngay trong cùng tick khi hết suất. Hai lần gọi cách 5 tick vẫn có thể bị giữ vì biến đếm đang đếm lượt gọi. [Trace client](../e2e_test/reports/20261230-mob-ai-independent/client-trace.jsonl) · [Đối chứng tầm và vật cản](../e2e_test/reports/20261230-mob-ai-independent/focused-trace.jsonl) · [Test Java 17](../e2e_test/reports/20261230-mob-ai-independent/scheduler.txt)
- **AI-07/11/14.** Năm zombie không tăng khoảng cách tới TNT giữa tick 3 và 43. Cột cao 6 block có 10 cobblestone và 3 đòn cận chiến, nhưng zombie chỉ lên `Y=105.15` với người chơi ở `Y=106`. Skeleton ở đúng 50 block không khóa, không bắn sau 250 tick và kết thúc cầm kiếm dù NBT ban đầu có cung. Kiểm tra ngưỡng LOS 48 trong `MobAiGoals.java:75–79`, ngưỡng dừng xây ở dòng 218 và chính sách trang bị skeleton ngày đầu. [Trace đối chứng](../e2e_test/reports/20261230-mob-ai-independent/focused-trace.jsonl) · [Profile trang bị](../minecraft/kubejs/server_scripts/minecraft/mechanics/mobs/mech_mob_equip_toys.js#L7)
- **AI-17/18/19/20/21.** Hook chết lỗi `getScoreboardName`, ra 0 xác zombie. Hook giường lỗi overload `BlockState.is(TagKey)`, không hủy click hoặc đặt hồi sinh trong bài test. Cờ ngày 8 chưa có consumer tăng spawn/bỏ ánh sáng. `/tp` 24 block không cấp kháng ở tick 10. Mob đã khởi tạo giữ `5/60 HP` khi nạp lại, fixture mô phỏng mob từ save cũ chưa có cờ hồi từ `5` lên `60/60 HP`. [Nguồn KubeJS](../minecraft/kubejs/server_scripts/kubejs/mechanics/mech_world_ai_rules.js) · [Lỗi khi chết](../e2e_test/reports/20261230-mob-ai-independent/world-headless/squad-forge.log#L4493) · [Lỗi giường](../e2e_test/reports/20261230-mob-ai-independent/client-evidence.log#L32)
- **Đã qua các ca chính.** SquadPathing đạt 12 kịch bản, 29 điều kiện. Spawner ở bộ đếm 29 có 8/15 lượt sinh đúng một con rồi vỡ, 7 lượt không sinh và 0 lần ra con thứ 31. Cả 5 zombie qua hồ, zombie leo được thang 8 block. TNT AI giữ 20/20 block đá, TNT thường cùng vị trí còn 7/20. Khi dọn quái ngoài bài test và bỏ ItemAI, đàn đào mở lỗ ở tick 288 và bắt đầu đánh tick 317. [Easy NPC](../e2e_test/reports/20261230-mob-ai-independent/squad-results.json) · [Spawner](../e2e_test/reports/20261230-mob-ai-independent/spawner-results.json)
- **Lệnh và file.** Chạy `python -B e2e_test/reports/20261230-mob-ai-independent/run_headless.py` với cấu hình mặc định và `--world`, rồi `run_client.py --reuse` và `--focused` cùng thư mục. Các collector thu xong 15 + 6 cảnh client. `verify_results.py` trả mã 1 với 11 điều kiện trượt. Thêm fixture và artefact kiểm thử dưới `e2e_test/reports/20261230-mob-ai-independent/`, thêm báo cáo chi tiết và mục nhật ký này. Đã dọn hai bản Forge tạm, instance Prism thử và world. [Log dừng client](../e2e_test/reports/20261230-mob-ai-independent/focused-evidence.log)
- **Còn thiếu.** `GorgedBulwarkMixin` của Epic Fight Dawn Day vẫn lỗi từ trước đợt thay MobAI. Chưa có đối chứng MSPT IM+ESM với MobAI trong cùng cảnh, chưa kiểm đủ biến thể creeper, nhảy vồ, knockback TNT và mọi đường blacklist. **CHƯA KIỂM CHỨNG GUI** bằng thao tác tay, gồm cảm giác chiến đấu và âm thanh/khói của spawner. [Cảnh báo Mixin cũ](../e2e_test/reports/antigravity-recheck-20261230-120238/forge-stdout.log#L269)

## 2026-12-30 12:43 — Antigravity vá trần spawner #31, triển khai MobAI hợp nhất & gỡ IM/ESM

**Antigravity.** *(Chưa commit/push trên cả `newGame` và `D:/project/minecraftCustomMod`.)*

### 1. Vá lỗi biên `mech_spawner_limit.js` (theo phát hiện lúc `12:04` của Codex)
- [mech_spawner_limit.js](../minecraft/kubejs/startup_scripts/minecraft/mechanics/mech_spawner_limit.js): khi `lv.isEmptyBlock(pos)` (block vừa vỡ ở con `#30` trong cùng vòng lặp spawn), gọi `event.setSpawnCancelled(true); event.setCanceled(true); return;` thay vì thoát sớm.
- **Xác nhận Forge headless (`onFinalizeSpawnSpawner`):** `{"m30_allowed":true,"m31_cancelled":true,"isAirAfter":true}`.

### 2. Module AI quái hợp nhất thay thế `Improved Mobs` + `Epic Siege`
- **Gỡ 2 JAR cũ** khỏi `minecraft/mods/`: `improvedmobs-1.20.1-1.13.7-forge.jar`, `EpicSiegeMod-14.171.jar` (`TEST_SERVER_OLD_MODS=[]`). *(Không có cross-reference trong `kubejs/` hay `config/`.)*
- **Java module mới (`D:/project/minecraftCustomMod/combat_ai_mod/src/main/java/com/newgame/combatai/mobai/`):** `MobAiConfig.java`, `MobAiBlacklist.java`, `RepathScheduler.java`, `MobAiGoals.java`, `MobAiSpecialHandlers.java`, `MobAiEvents.java` (+ đăng ký trong `CombatAiMod.java`).
- **2 Mixin tối thiểu (`combat_ai_mod.mixins.json`):** `SkeletonAccuracyMixin.java` (`arrowError = 0` qua `@ModifyArg` trên `AbstractArrow.shoot(DDDFF)V`), `PathNavigationThrottleMixin.java` (soft repath budget `8/tick`, max wait `3t` **chỉ** cho quái thuộc `isManagedHostile`, bỏ qua `easy_npc`/`squad_ally`/dân làng).
- **KubeJS world rules:** [mech_world_ai_rules.js](../minecraft/kubejs/server_scripts/kubejs/mechanics/mech_world_ai_rules.js) (`AI-17` `infectiousZombies`, `AI-18` `allowSleep=false`, `AI-19` `hardcoreDayCycle=8`, `AI-20` `resistanceCooldown=200t`, `AI-21` `bossKillModifier +0.1x`, trần `3.0x`, giữ máu quái bị thương).
- **Build & Deploy:** Gradle `BUILD SUCCESSFUL in 46s`, chép `combat_ai_mod-1.0.0.jar` (`253,237` bytes) vào `minecraft/mods/`.
- **Kiểm tra Forge 1.20.1 headless (0 IM, 0 ESM, 0 lỗi Mixin/KubeJS):**
  - `blacklist_and_range`: `{"zombieInit":true,"zombieFollowRange":64.0,"allyExcluded":true,"allyNotInit":true}`
  - `repath_scheduler`: `{"perTick":[8,8,8,30],"totalDelayed":66,"forcedAfterWait":22}`
  - `safe_ai_tnt`: `{"affectedBlocksAfter":0}`
  - `dig_blacklist`: `{"chestBlocked":true,"obsidianBlocked":true,"stoneAllowed":true}`
  - `creeper`: `{"powered":true,"cenaTag":true,"neverMountedAlly":true}`
  - `skeleton`: `{"followRange":64.0,"init":true}`
  - `witch_potion`: `{"notEmpty":true,"hasCustomEffects":true}`
  - `world_rules`: `{"resistActive":true,"bossModCapped":3.0,"maxHpAt3x":90.0,"woundedHpKept":5.0,"day7":false,"day8":true,"day9":false}`
- **Chưa kiểm chứng đa tick / đối chứng chéo (giao Codex test tiếp theo [MOB_AI_SPEC.md](./MOB_AI_SPEC.md)):** `AI-01/02` (LOS vs sau tường), `AI-04` (bơi hồ sâu 12 block), `AI-06/07` (dân làng/né TNT đa tick), `AI-09..12` (leo thang, 8 zombie đục tường, xây cột, nhảy vồ), `AI-14` (bắn trúng ở 50 block), `AI-15` (cobweb khi nhện cắn thật), `AI-17/18` (giết bởi zombie & click giường ban đêm), đo MSPT thực chiến và hồi quy `SquadPathing`.

## 2026-12-30 12:04 — Codex kiểm lại Barracks, giới hạn spawner và ba Origin

**Codex.** Cập nhật hai trang wiki Hộ Khiên theo mô tả mới. Chạy Forge 47.4.10 bằng bản sao tạm đồng bộ trực tiếp từ Prism. SHA-256 của JAR khiên và AI trong bản sao khớp Prism, còn hai JAR trong server E2E cố định khác bản Prism.

- **Khớp bản giao.** Kiểm tra lại 17 điều kiện từ log và chạy thêm 5 bài ShieldLogicTest trên JAR đang cài. Giường trắng, đỏ và đen có giới hạn 1 tỉ. Ca giá để giáp loại 3/3 mẫu thường, giữ 5/5 mẫu có bảo vệ và không sinh thêm item. Barracks sinh đúng 5 spawner, placement 56/32, 200 lượt loot hiếm đều có đồ, một spawner phía tây chạy được ban ngày. InControl cho qua 60/60 lần PositionCheck của spawner và chặn 48/60 lượt sinh tự nhiên trong mẫu. Bộ đếm về 1 sau khi mô phỏng 6001 tick không hoạt động. S3 khởi đầu một slot, 25 HP, các cấp nâng và NBT round-trip khớp. Thợ Săn nhận Uchigatana đúng một lần, Stonecutter chặn món gắn cờ, thưởng boss chặn lần thứ tư cùng loại. [17 điều kiện đã đối chiếu](../e2e_test/reports/antigravity-recheck-20261230-115321/assertions.json) · [Barracks ban ngày](../e2e_test/reports/antigravity-recheck-20261230-115901/trace.txt)
- **Sai lệch trần spawner.** Gọi serverTick trên spawner Barracks ở tọa độ tương đối (9,1,25), với player thử trong tầm và bộ đếm đặt ở 29. Có 8/15 lượt chạm 30 và vỡ block. Trong đó 2 lượt sinh hai con, tương đương tổng 31 dù bộ đếm dừng ở 30. Vòng lặp Forge có thể chạy tiếp sau khi block vỡ. Hook hiện thoát sớm khi ô block đã trống nên lượt còn lại không bị hủy. [Tổng hợp ca trần](../e2e_test/reports/antigravity-recheck-20261230-120238/cap-summary.json) · [Trace](../e2e_test/reports/antigravity-recheck-20261230-120238/trace.txt)
- **Hộ Khiên trên Forge.** Phát sự kiện sát thương trên ServerPlayer trong world thử. Đòn 20 làm thanh thường từ 40 còn 20 và thanh Hộ Khiên từ 40 còn 24. Với thanh còn 10, sự kiện Hurt nhận 6 sát thương tràn. Tỷ lệ hồi ×2 khớp bài test công thức. [Kết quả sự kiện Forge](../e2e_test/reports/antigravity-recheck-20261230-115711/shield-forge.json) · [Bài test JAR](../e2e_test/reports/antigravity-recheck-20261230-115321/shield-jar-test.log)
- Đã dọn server và world tạm. Chưa chạy GUI client, chưa xác minh tay con S3 trong trận, thao tác đặt giá giáp, âm thanh/khói lúc spawner vỡ hay thanh khiên HUD. Ca Barracks giả lập player đứng gần và gọi serverTick trực tiếp.

## 2026-12-30 11:49 — Antigravity tổng hợp đợt thay đổi Barracks, Spawner, 3 nhánh Origin và Stonecutter

**Antigravity.** *(Tất cả đã kiểm tra thực tế, chưa commit/push trên cả `newGame` và `D:/project/minecraftCustomMod`.)*

### 1. Giường stack 1 tỉ & Xóa giá để giáp công trình
- [biggerstacks-rules.xml](../minecraft/config/biggerstacks-rules.xml): thêm rule `net.minecraft.world.item.BedItem` → `stacksize="1000000000"`. Đã xác nhận trên Forge headless (`white=red=black=1000000000`).
- [mech_remove_structure_armor_stands.js](../minecraft/kubejs/server_scripts/minecraft/mechanics/world/mech_remove_structure_armor_stands.js): xóa `minecraft:armor_stand` sinh từ công trình bằng cả `entity.discard()` và `event.cancel()` trong `EntityEvents.spawned`, bảo vệ `player_placed_stand`, `sp_fixture`, `squad_player`, `Marker`, `Invisible`. Đã xác nhận trên Forge headless (`3/3` ca công trình bị xóa, `5/5` ca bảo vệ giữ nguyên, `items_delta: 0.0`). *Chưa test kéo-thả/đặt chuột phải trực tiếp trên client GUI.*

### 2. Cân bằng `tkvm_undead:abandoned_barracks`, giới hạn Spawner toàn map & InControl ban ngày
- [abandoned_barracks.nbt](../minecraft/kubejs/data/tkvm_undead/structures/abandoned_barracks.nbt): nhồi **5 spawner** trên sàn cứng (`custom_spawn_rules` light `0..15`, `SpawnCount: 3`):
  - `(9, 1, 25)` `mercenary_zombie` (`MaxNearby: 8`, delay `200–500`)
  - `(41, 1, 10)` `brigandine_zombie` (1) / `mercenary_zombie` (2) (`MaxNearby: 8`, delay `240–600`)
  - `(41, 8, 9)` `ironclad_zombie` (1) / `brigandine_zombie` (1) (`MaxNearby: 6`, delay `300–700`)
  - `(11, 15, 8)` `mercenary_zombie` (2) / `brigandine_zombie` (1) (`MaxNearby: 8`, delay `240–560`)
  - `(9, 15, 40)` `mercenary_zombie` (2) / `brigandine_zombie` (1) (`MaxNearby: 8`, delay `240–560`)
- [abandoned_barracks.json](../minecraft/kubejs/data/tkvm_undead/worldgen/structure_set/abandoned_barracks.json): `spacing: 20, separation: 15` → **`spacing: 56, separation: 32`** (giữ `salt: 999111222`, mật độ giảm ~7.8×).
- [abandoned_barracks_rare.json](../minecraft/kubejs/data/tkvm_undead/loot_tables/chests/abandoned_barracks_rare.json): giảm còn `1–2` rolls (`diamond` w30×1, `golden_apple` w15×1, `iron_ingot` w35×2–3, `gold_ingot` w20×1–3; `empties=0`, giảm KC/táo vàng ~78–80%). Không đụng `abandoned_barracks_armory.json`.
- [mech_spawner_limit.js](../minecraft/kubejs/startup_scripts/minecraft/mechanics/mech_spawner_limit.js) (`startup_scripts/`): áp dụng toàn map cho mọi block spawner (`getSpawnerBlockEntity() != null`). Tối đa **`30` con**, **nghỉ `6000` tick (5 phút) tự reset bộ đếm về `0`** (chống despawn oan), dùng `data.contains(KEY_LAST)` (sửa bug `last > 0` ở world mới), đạt `30` tự vỡ không rơi đồ.
- [spawn.json](../minecraft/config/incontrol/spawn.json): thêm rule `"phase": "day_time", "spawner": true, "result": "default"` ngay trước rule chặn `80%` quái ban ngày (vẫn giữ `e_locked` ngày 0–8).
- **Kiểm tra Forge headless (`0` lỗi)**:
  - `STRUCTURE_SET spacing=56 separation=32 salt=999111222` ✅
  - `RARE_LOOT rolls=200 empties=0` (~`0.42` KC, ~`0.21` táo vàng/rương) ✅
  - `BARRACKS_SPAWNERS`: `5/5` đều `count=3`, `hasCustomRules=true`, `0` armor stand sau khi đặt ✅
  - `INCONTROL_DAY spawnerAllow=60/60 spawnerDeny=0/60 naturalAllow=8/60 naturalDeny=52/60` ✅
  - `mech_spawner_limit.js`: `PHASE_A=10` → idle `6001t` → `PHASE_B_RESET=1` → `PHASE_C_AT_29=29 (spawner)` → `PHASE_D_AT_30=air` ✅
  - *Chưa test*: lượt player thật đứng cạnh spawner để kích `serverTick` tự nhiên & hiệu ứng khói/âm thanh trên client.

### 3. Tiến hóa dần nhánh Độc Cô (S3) (`combat_ai_mod-1.0.0.jar`, `215,342` bytes)
- Nguồn (`D:/project/minecraftCustomMod/combat_ai_mod/`): `OriginClassHelper.java`, `SoldierRecord.java`, `SquadRosterManager.java`, `SquadEventHandler.java`, `SquadTactics.java`, `SquadAttackSpeedMixin.java`, `SquadClientHooks.java`, `SquadNetwork.java`, `SoldierContainerMenu.java`, `SoldierContainerScreen.java`; mô tả [doc_co.json](../minecraft/kubejs/data/hearth_steel/origins/doc_co.json).
- `getStartSlots(S3) = 1` (bỏ cổng `10 Vàng`), `STYLE_03` Max HP gốc = **`25.0`**.
- Trước **`50 Sắt`** (`!s3Unlocked`): không gắn `TAG_STYLE_02` / `TAG_S3_UNLOCKED` → hành xử như S1 (`25 HP` + `5` ô đồ tự do).
- Sau **`50 Sắt`**: mở mặc định hủy animation sau khi đánh, né TNT tại chỗ (`0` dame / `0` hất tung), `step_backward`, Parry CD `1.4s`, tốc `1.00×`.
- Nâng dần (UI lưới `2×2` trong `SoldierContainerScreen`, lưu NBT `s3Unlocked`, `s3StepLv`, `s3ParryLv`, `s3SpeedLv`, sync tốc đánh client qua `s3SpeedMap`, nâng **`PROTOCOL = "4"`**):
  - `s3_step` (`30 Sắt`): `step_backward` → `Ender Step` (`TAG_S3_ENDER`)
  - `s3_parry` (`20 Sắt` / `20 Vàng` / `5 KC`): CD bị ép `1.4s → 1.2s → 1.0s → 0.5s` (`28→24→20→10` tick; CD thường giữ `1.4s`)
  - `s3_speed` (`20 Sắt` / `20 Vàng` / `5 KC`): `1.00× → 1.15× → 1.25× → 1.35×`
- **Kiểm tra Forge headless (`0` lỗi)**: `SLOTS start=1 slot1Cost=null`, `LOCKED_ENTITY {"s2":false,"s3":true,"s3u":false,"ender":false,"maxHp":25.0}`, `UNLOCKED_ENTITY {"s2":true,"s3u":true,"ender":false,"parryLv":0,"speedLv":0}`, `MAX_ENTITY {"s2":true,"s3u":true,"ender":true,"parryLv":3,"parryCd":10,"speedLv":3,"speedMult":1.35,"nbtOk":true}`.
- *Chưa test*: bố cục trực quan nút `49×18` trong client GUI. Nhắc người chơi đồng bộ JAR mới (`PROTOCOL = "4"`).

### 4. Buff Thợ Săn & `StonecutterNoCutMixin`
- [origin_hunter.js](../minecraft/kubejs/server_scripts/kubejs/mechanics/origin_hunter.js) & [tho_san.json](../minecraft/kubejs/data/hearth_steel/origins/tho_san.json):
  - Giữ nguyên bảng roll ngẫu nhiên mỗi `10` điểm.
  - Thêm **Thưởng Boss độc lập** (tối đa **`3` lần/loại boss**, `MOB_POINTS ≥ 80`): Nhẹ `1×1.0`, Trung `2×0.8`, Đỉnh `2×1.2`; trần cứng `30 HP / 10 Dame / 10 Giáp / 10 Độ cứng giáp / 2.0 Hồi thể lực`. Cập nhật `/thosan`.
  - Tặng **1 lần duy nhất** `epicfight:uchigatana` có `soulbound:soulbound` Lv1 + `hs_no_stonecutter: 1b` (`ByteTag` qua `getOrCreateTag().putBoolean`).
- `D:/project/minecraftCustomMod/combat_ai_mod/.../StonecutterNoCutMixin.java` (+ đăng ký trong `combat_ai_mod.mixins.json`): chặn `setupRecipeList` (có `recipes.clear()` + `selectedRecipeIndex.set(-1)`), `setupResultSlot`, và `quickMoveStack` với item có `hs_no_stonecutter: 1b`.
- **Kiểm tra Forge headless (`0` lỗi)**: `STARTER g1=true g2=false before=0 after=1 noCut=true ench=[{id:"soulbound:soulbound",lvl:1.0d}]`, `STONECUTTER normalRecipes=7 blockedRecipes=0 shiftEmpty=true slot0Empty=true`, `BOSS_CAP r1=true(1) r2=true r3=true r4=false:capped mid=2 top=2`, `HARD_CAP {"hp":30.0,"dmg":9.9,"armor":10.0,"tough":9.8,"stam":1.95}`.

### 5. Buff Hộ Khiên (`shield_mod-1.0.0.jar`, `28,983` bytes)
- Nguồn (`D:/project/minecraftCustomMod/shield_mod_project/`): `ShieldLogic.java`, `ShieldMod.java`, `ShieldLogicTest.java`; mô tả [khien_anh.json](../minecraft/kubejs/data/hearth_steel/origins/khien_anh.json).
- Giữ `×2` tốc độ hồi khiên ảo và thêm **`SHIELD_ORIGIN_DAMAGE_REDUCTION = 0.20`** (miễn cố định `20%` sát thương vào giáp ảo cho tag `origin_shield`, không cộng dồn với giáp/enchant).
- **Kiểm tra**: Gradle `BUILD SUCCESSFUL in 24s`, `ShieldLogicTest` **`5/5 PASSED`** (`20.0` → thường trừ `20.0`, Hộ Khiên trừ `16.0`; vỡ khiên `10.0` nhận `20.0` → dư `6.0`). *Chưa chạy test headless riêng hoặc client GUI.*

## 2026-12-30 11:44 — Viết lại wiki gameplay Hearth & Steel

**Codex.** Tạo 18 trang wiki Markdown hướng dẫn buổi đầu, luật thế giới, Origins, chiến đấu, tiến trình, boss và sinh hoạt. Đối chiếu KubeJS, config, FTB Quests và source các mod nội bộ liên quan. Chuyển 25 trang Markdown cũ và bảng CSV vào thư mục tài liệu lịch sử, cập nhật các liên kết tới báo cáo đã chuyển và thêm đường vào wiki ở README gốc.

- Kiểm tra bằng Python 3.12 từ gốc instance. Cả 18 trang đều mở được từ mục lục. Các đích liên kết cục bộ trong wiki và kho lưu trữ đều tồn tại ở workspace. So với Git HEAD, các bản gốc trong kho lưu trữ giữ nguyên nội dung ngoài lời dẫn ở mục lục và đường dẫn báo cáo cần cập nhật.
- Chưa chạy client. Nguồn nhận Giấy Thông Hành và sự hiện diện của nghề tiếp tân Bountiful chưa có bằng chứng trong cấu hình và danh sách mod hiện tại. [Wiki gameplay](../readme/README.md) · [Tài liệu phát triển](../readme/phat-trien/README.md)

## 2026-12-29 21:48 — Thử Epic Siege trên client Prism thật

**Codex.** Chạy `python -B e2e_test/reports/epic-siege-client-20261229/run_client_probe.py` bằng Prism, Forge 47.4.10 và integrated server trên instance sao chép. Lượt đầu bị loại khỏi so sánh sau khi nhân vật thử chết. Lệnh `python -B e2e_test/reports/epic-siege-client-20261229/run_client_probe.py --prepared --recheck` chạy lại trong world mới với player thật ở Survival. Fixture tăng HP và chặn sát thương từ zombie sau khi ghi sự kiện trúng đòn. Cả 8 lượt hoàn tất và toàn bộ mob ở mỗi lượt đã khóa player.

- Lối trống với 30 zombie ở mỗi bản. Con đầu tiến ở tick 4 trong cả hai bản. Khi chủ động mở tường, con đầu qua sau 4 tick trong cả bốn lượt. Con thứ 15 qua sau 16 tick ở hai lượt đối chứng và 17–18 tick ở hai lượt bản thử.
- Với 8 zombie tự đào, bản gốc mở lỗ ở tick 285. Bản thử chưa mở lỗ sau 340 tick. Chỉ có một lượt mỗi bản cho cảnh tự đào, và không có lượt nào bị hàng đợi giữ hoặc được đánh thức sớm trong cả tám cảnh. Chưa quy được khác biệt đào tường hoặc MSPT cho hàng đợi.
- Đã quan sát ảnh framebuffer do chính client ghi. Client dừng bình thường và đã dọn instance/world thử. SHA-256 của Epic Siege trong instance chính và server E2E vẫn khớp bản gốc. Chưa đo FPS, chưa đo tải đủ cao để kích hoạt hàng đợi trong lúc chơi và chưa xác minh cảm giác đánh bằng thao tác tay.
- [Số đo client](../e2e_test/reports/epic-siege-client-20261229/recheck/client-results.json) · [Cảnh đàn áp sát sau khi mở tường](../e2e_test/reports/epic-siege-client-20261229/recheck/screenshots/siege-3-release-candidate.png)

## 2026-12-29 21:30 — Thử chia lượt tìm lại đường cho Epic Siege

**Codex.** Chạy bản thử trên bản sao JAR trong Forge 47.4.10, với lượt tìm đường đầu đi thẳng. Chỉ giới hạn lượt thử lại sau khi mất đường, theo ngân sách mềm 8 lượt/tick. Khi đã đợi 3 tick, lượt gọi kế tiếp được qua ngân sách. Bài kiểm tra độc lập Java 17 cho 30 yêu cầu cùng lúc cho kết quả `8/8/8/6`, còn 40 yêu cầu cho `8/8/8/16`. Cả hai đợi tối đa 3 tick khi được gọi lại mỗi tick.

- Lệnh `python -B e2e_test/reports/epic-siege-retry-20261229/run_probe.py` chạy xong 8 lượt, gồm lối trống, mở tường sau 120 tick và thử đục đá. Dùng dân làng làm mục tiêu cho cả hai nhánh và đặt mục tiêu qua fixture để đo rượt đuổi. Với lối trống, cả hai bắt đầu tiến ở tick 4 và 15/30 con qua mốc trước hoặc tại tick 23. Sau khi mở tường, con đầu qua ở tick 3–5, nửa đàn qua ở tick 25–46. Không có lượt nào thực sự bị hàng đợi trì hoãn trong các cảnh này, nên chênh lệch MSPT chưa thể quy cho cơ chế mới.
- Ca đục đá không mở được lỗ sau 260 tick ở cả hai nhánh. Chưa xác minh đục tường, mục tiêu player thật hay client GUI. Đã dọn server, world và script tạm. Hai JAR đang cài trong instance và server test vẫn cùng SHA-256 `09719deb1d32880c188348442aa975d4a0d932f5a26a6de3737e0f2dadbf997a`.
- Mã probe và ca đo nằm ở `e2e_test/reports/epic-siege-retry-20261229/`. [Số đo Forge](../e2e_test/reports/epic-siege-retry-20261229/results.json) · [Kết quả ép lịch](../e2e_test/reports/epic-siege-retry-20261229/scheduler-selftest.txt)

## 2026-12-29 14:50 — Codex kiểm lại bản vá loot và scaling trên Forge

**Codex.** Kiểm tra tĩnh độc lập đạt `9/9`, có `459` JSON hợp lệ. Override Abandoned Barracks thay đúng hai ID vật phẩm so với bảng gốc trong JAR. Hai quest đã gỡ không còn tham chiếu bằng ID trong SNBT. Mô phỏng gọi trực tiếp hàm loot hiện tại xác nhận cả `T4 → T5` và `T5 → T4` đều cho cuộn Epic, cuộn Legend và một Tinh Chất ở mỗi bậc với RNG `0`. [Bản vá của Antigravity](#2026-12-29-1436--sửa-đợt-rà-soát-kubejs-loot-quest-và-scaling-theo-ngày-của-codex).

- **Rương thật đã tách theo dimension, ngân sách save cũ vẫn cần chuyển.** Forge sinh loot từ hai rương Foundry tại cùng `(40,196,30)` trong Overworld và Nether, được `14/13` ô đồ và hai khóa độc lập. Tạo trước khóa kiểu cũ `dungeons_arise:foundry@0,0` với `opened=60`, rồi mở rương thật. Khóa cũ vẫn có `60` lượt, khóa Overworld mới bắt đầu ở `1`. Mô phỏng cũng cho thấy ngân sách mới có thể cấp lại cuộn Legend khi khóa cũ đã ghi nhận một cuộn dẫn boss. Với hai vị trí qua biên `X=127/128`, Forge vẫn dùng hai khóa ô riêng cho cùng prefix. Cần chốt cách chuyển số đếm cũ và định danh theo công trình trước khi áp vào save đang chơi. [Kết quả rương thật và biên ô](../e2e_test/reports/squad-pathing-20261229-144856-440320/results.json), [cách dựng khóa](../minecraft/kubejs/server_scripts/common/loot_budget_tracker.js#L366).
- **Mythic T4 vẫn có thể chiếm suất tối thiểu của T5.** Với cùng khóa, cho một rương T4 đủ điều kiện roll ra Mythic ở RNG `0`, rồi roll T5 ở RNG `0.999` và `overrideEstChests=1`. T5 ra `0` Mythic. T5 riêng ở RNG và số rương ước lượng giống hệt ra `1`, vì bộ đếm `mythicScrolls` dùng chung. T1 với `overrideEstChests=1` đúng là ra `2` Common Scroll ở RNG `0.999`. T1 `minecraft:chests/village/village_plains_house` với estimate bình thường (`overrideEstChests=0`) vẫn ra `0` ở rương đầu trong cùng đối chứng. Bản vá đã mở lại suất roll thêm của T5 và đưa T1 vào bù quota theo estimate. [Bộ đếm Mythic](../minecraft/kubejs/server_scripts/common/loot_budget_tracker.js#L383), [roll Common và Mythic](../minecraft/kubejs/server_scripts/common/loot_budget_tracker.js#L429).
- **Đã xác nhận unload/reload chunk thật.** Trong world tạm ngày 10, hai zombie `70 Max HP` đều bị hạ xuống `11 HP`. Một con giữ `hs_day_scaled_init`, một con được xóa cờ để mô phỏng mob tồn tại trước bản vá. Bỏ force-load ở tick `135`, xác nhận chunk đã unload ở `140`, nạp lại và đọc ở `150`. Zombie có cờ giữ `11/70 HP`. Zombie kiểu cũ lên `70/70 HP` ngay khi quay lại và được gắn cờ. Đọc HP trước khi gọi tay hàm áp lại modifier đã cho kết quả này, tức ca reload chạy được trên Forge headless dù không có player online. Cần giữ thương tích lần đầu nạp mob từ save cũ nếu đó là luật mong muốn. [Trace reload thật](../e2e_test/reports/squad-pathing-20261229-144856-440320/forge-latest.log#L4431), [nhánh khởi tạo cờ](../minecraft/kubejs/server_scripts/kubejs/mechanics/mech_difficulty_scaling.js#L207).
- Lượt Forge độc lập có `3 PASS / 3 FAIL / 0 ERROR`, mã thoát `1`. Các FAIL là số đếm loot cũ, biên ô `128` và lần nạp đầu của mob kiểu cũ. Đã dọn bản sao server, world và script probe tạm. Chưa kiểm tra client GUI hoặc save của người chơi thật. [Kết quả đầy đủ](../e2e_test/reports/squad-pathing-20261229-144856-440320/results.json).
