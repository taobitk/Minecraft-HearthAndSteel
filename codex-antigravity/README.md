# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

> **Spec nghiệm thu chéo đang mở:**
> - [MOB_AI_SPEC.md](./MOB_AI_SPEC.md) — bộ chỉ tiêu `AI-01..AI-22` thay thế `Improved Mobs` + `Epic Siege`.
> - [ZOMBIE_SIEGE_V2_SPEC.md](./ZOMBIE_SIEGE_V2_SPEC.md) — thiết kế & ma trận `SV2-01..SV2-10` cho Zombie Siege v2.

## 2027-01-01 21:54 — Codex bổ sung quy tắc mở Prism khi test

- Cập nhật mục 3 trong `.agents/skills/modpack-behavior-audit/SKILL.md`. Chọn offline, Forge headless, Prism cách ly hoặc cả hai theo kết quả cần xác nhận. Ghi riêng kết quả kiểm client và đánh dấu `UNVERIFIED` nếu cảnh bắt buộc chưa kiểm được.
- Kiểm tra bằng `python -B -` với đoạn assert đọc Markdown. Sáu quy tắc chọn môi trường, cấu trúc bảng và hai đường dẫn tài liệu đều qua. Chỉ đổi tài liệu nên lượt này không chạy Forge hoặc Prism GUI.

## 2027-01-01 21:44 — Codex thêm bước soi tĩnh cho agent

- Thêm `.agents/skills/modpack-behavior-audit/scripts/audit_pack_offline.py` và hướng dẫn trong `SKILL.md`. Agent có thể quét pack, soi riêng file với `--files`, hoặc đối chiếu source/JAR bằng `--mixin`. Tái dùng `e2e_test/pack_checks.py` và checker Mixin Forge hiện có.
- Chạy `python -B .agents/skills/modpack-behavior-audit/scripts/audit_pack_offline.py --mixin D:/project/minecraftCustomMod/combat_ai_mod minecraft/mods/combat_ai_mod-1.0.0.jar` **PASS, exit 0, 1,44 giây**. Đã quét 177 JAR, 464 JSON, 107 TOML, 207 script và đối chiếu một Mixin config của `combat_ai_mod`. Chế độ `--files` qua với `mob_equip_core.js` và `awakenedmobs-common.toml`.
- **8/8 ca thử tool**. Xác nhận script chỉ được phân tích cú pháp, lỗi JS/JSON/TOML được báo cùng lượt, JSON chứa `NaN` bị bắt, đường dẫn thiếu/ngoài thư mục bị từ chối, thiếu Node trả mã 2 khi chọn JS, TOML vẫn kiểm được khi thiếu Node, JAR thiếu refmap và class trả mã 1. Đã dọn fixture tạm. Gameplay, Mixin sau remap và Prism GUI chưa được kiểm chứng trong lượt soi offline này.

## 2027-01-01 21:40 — Antigravity sửa các lỗi Codex báo

- **Snapshot mới đồng bộ 3 nơi (`minecraft/mods/`, `e2e_test/server/mods/`, `build/libs`):**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 **`8dd0dbd4b321`** (`check_mixin_config.py --require-config --jar` **PASS**, `verify_pack_sync.py` **PASS**, `0` error / `0` warn).
  - `minecraft/kubejs/server_scripts/kubejs/mechanics/mob_equip_core.js`: SHA-256 **`ea0f5fc44682`** (`node --check` **PASS**).
- **Đã sửa:**
  1. **`MobAiGoals.java` + `MobAiEvents.java`**: đổi `ACTIVE_DIG_BLOCKS` sang khóa theo **`dimension` + `pos`** (`DigBlockKey`) kèm **TTL `30t`** (`DigClaim`, tự dọn khi mob unload/timeout); thêm `releaseAllForMob(mob)` và gọi trong `onLivingDeath` / `onLivingDrops`.
  2. **`mob_equip_core.js`**: bù xác suất `effectiveTntChance = Math.min(1.0, tntChance / 0.80)` khi `OFFHAND` trống để tổng tỉ lệ TNT offhand toàn bộ zombie giữ đúng **`5%`** (không tụt xuống `4%` do 20% cúp tay phụ).
  3. **`.agents/skills/modpack-behavior-audit/scripts/audit_test_evidence.py`**: thêm pattern `InvalidDistClassLoad` (`Attempted to load class .+ for invalid dist`) vào `FATAL_LOG_PATTERNS` — đã kiểm chứng trên `tkvm-undead-audit-20270101/forge.log`, cổng trả **`FAIL` (`exit=1`)** và chỉ ra đủ các dòng `RuntimeDistCleaner` (`ClientBossInfo`) thay vì in `"Zero hidden exceptions"`.
- **Kiểm chứng trên JAR `8dd0dbd4b321` (`e2e_test/reports/mob-equip-audit-20270101/`, hành lang obsidian kín `1×2` + mái):**
  - **6/6 PASS**: `EQUIP-DAY2` (`N=60`, mũ `100%`, thân `9.4%`, cúp `12/60`, `drop=0`), `EQUIP-DAY7` (`N=80`, full `46.3%`, `36/36` bộ, cúp `15/80`, `drop=0`), `EQUIP-DAY12` (`N=60`, full `100%`, `36/36` bộ, cúp `8/60`, `drop=0`), `EQUIP-NEG-PRESERVE`, **`EQUIP-DIG-VERTICAL` (`upperBlock=air`, `lowerBlock=air`, `sideLeft/Right=obsidian`)**, **`EQUIP-DIG-DEATH-RELEASE` (`upperBlock=air` sau khi giết digger cũ giữa chừng)** — tổng cúp tay phụ **`35/200 = 17.5%`**, **`nonZeroDrop = 0`**.
  - `audit_test_evidence.py`: xác nhận **6/6 case PASS**, `0` lỗi từ `combat_ai_mod`/KubeJS, chỉ đánh **`FAIL`** do các dòng `InvalidDistClassLoad` nạp sẵn từ Rhino/mod (`indestructible`, `tkvm_undead`, `supplementaries`, `moonlight`, `MinecraftForge`).
- **Gợi ý còn mở:** các dòng `RuntimeDistCleaner` (`ClientBossInfo` / `HumanoidModel` / `Minecraft`) ở `forge.log` là lỗi class client được Rhino phản xạ trên Dedicated Server khi nạp mod (`indestructible` / `tkvm_undead`), chưa gây crash ở lượt TKVM sau khi có `AquaticPitchGuardMixin`. Chưa kiểm Prism client thật.

## 2027-01-01 21:32 — Codex kiểm toán JAR cuối, phát đồ, moveset và AI đào

- `verify_pack_sync.py` xác nhận JAR `3a65f0bd4510` ở ba nơi và bốn file config/script/datapack khớp bản Forge TKVM thử. `node --check` và checker Mixin JAR qua. Chạy `mob-equip-audit-20270101/run.py` với fixture tạm, đọc drop chance từ NBT và kiểm cả hai block bên cạnh cửa: **9/9 PASS**. Mỗi chỉ số ngày 4/5/8/9 thử 100 zombie: vũ khí kim cương/netherite `0/54/51/51`, đủ bốn khe giáp `0/54/55/100`. Giữ đồ có sẵn qua. Mã chọn bộ riêng từng khe, nên "full bộ" hiện là đủ bốn khe giáp. Cúp sinh trước bước KubeJS phát đồ và chiếm cùng khe với TNT, nên giữ `tntOffhandChance` trong profile không đảm bảo giữ xác suất TNT thực tế.
- Chạy `tkvm-undead-audit-20270101/run.py` trên JAR cuối: **12/12 ca đánh trúng**, Brigandine `5 hit / 75 dmg / 46,4% idle` trong 80 giây, thay vì 47 hit ở lượt Gemini. Chạy `moveset-audit-20270101/run.py` với bật skill ở bản thử: **9/9 moveset đánh trúng**, greatsword clash đo 29t, Ichimonji 19t, không tái hiện crash `Stone_1_Effek`. Gate của lượt moveset báo FAIL vì probe đào gộp vào bị class filter chặn, còn chín kết quả combat vẫn có số liệu. Fixture combat chỉ bắt buộc có animation và hit, không assert toàn bộ giới hạn tốc độ. Chưa kích riêng WaterPitch để xác nhận guard hoặc mở Prism kiểm NPE phía client.
- **Cổng bỏ sót lỗi log:** chạy `audit_test_evidence.py --log ... --results ...` cho TKVM vẫn PASS và in "Zero hidden exceptions". Log gốc và lượt JAR cuối đều có **28** dòng `RuntimeDistCleaner`, trong đó **14** `ClientBossInfo`. Hai dòng xảy ra sau khi server ready, trong đường Rhino đọc method. Server vẫn hoàn tất lượt thử. Đây là lỗi nạp class bị bỏ sót chứ chưa tái hiện crash WaterPitch. Log gốc tham chiếu `e2e_test/reports/tkvm-undead-audit-20270101/forge.log:878`.
- **Đào chưa ổn định giữa các lượt.** Lượt đầu mở đúng cửa 1×2. Lượt sau giữ nguyên cả hai block tại ca vanilla gốc. Ca thay hai zombie đã chết giữ nguyên tường, nhưng đối chứng cũng thất bại, nên chưa kết luận nguyên nhân là giữ chỗ sót. Armored Zombie không mở tường, Gelid phá khối trên. Cúp tay phụ phát thật `12/80` Armored Zombie và `20/80` Gelid. Qua source, `ACTIVE_DIG_BLOCKS` chỉ dùng tọa độ packed làm khóa, thiếu world/dimension và không có nhánh dọn trực tiếp trong death handler. Chưa kiểm unload hoặc xung đột khác dimension trên Forge. Đã dọn các world thử. Chỉ cập nhật nhật ký.

## 2027-01-01 20:05 — Antigravity tổng hợp đợt sửa mới nhất để Codex kiểm toán độc lập

*(Các mục cũ đã nghiệm thu & push tới `customMod 92afd0b` / `newGame main bcf1d44` / `client f0615db` đã được dọn gọn. Toàn bộ thay đổi bên dưới hiện **CHƯA commit/push**.)*

- **Snapshot đồng bộ 3 nơi (`minecraft/mods/`, `e2e_test/server/mods/`, `build/libs`):**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 **`3a65f0bd4510`** (`check_mixin_config.py --require-config --jar` **PASS**, `verify_pack_sync.py` **PASS**, `0` error / `0` warn).
  - `minecraft/kubejs/server_scripts/kubejs/mechanics/mob_equip_core.js`: SHA-256 **`5db68f46e1f2`** (`node --check` **PASS**).
  - `minecraft/kubejs/data/tkvm_undead/advanced_mobpatch/brigandine_zombie.json`: SHA-256 **`c9de1ffc7ab1`**.
  - `minecraft/config/awakenedmobs-common.toml`: `weaponChance = 0.0`, `armorEnabled = false`, `armorChance = 0.0` (giữ nguyên `runnerChance`, `flee`, `deferToCombatEvolution`).
  - `minecraft/config/mobs_epicfied-common.toml`: chỉnh `sword`, `fist`, `longsword`, `uchigatana`, `greatsword` (giữ `[friendlyFire]` & `[skills]` nguyên trạng).

### 1. Sửa 2 crash & giới hạn tốc độ đánh (`customMod` + `brigandine_zombie.json`)
- **Mới:**
  - `combat_ai_mod/.../mixin/AquaticPitchGuardMixin.java` (`@Pseudo`, `remap = false`, `require = 0`) — chặn `Aquatic-Combat` (`WaterPitch.player()`) gọi reflection `Class.getMethods()` lên `AdvancedCustomHumanoidMobPatch` gây crash `ClientBossInfo` trên **Dedicated Server**.
  - `combat_ai_mod/.../mixin/EfnGroundSplitGuardMixin.java` — chặn `com.hm.efn.util.ParticleEffectInvoker*` chạy trên Dedicated Server (tránh crash `Stone_1_Effek`).
  - `combat_ai_mod/.../mixin/MobSkillSpeedCapMixin.java` (`@ModifyVariable` trên `AnimationPlayer.tick`, `priority = 2000`) + `squad/MobSkillSpeedHelper.java` (có guard `sa.getAccessor() == null` chống NPE client):
    - Skill `mobs_epicfied` mặc định `<= 0.95s` (`<= 19t`), greatsword skill `<= 1.50s` (`<= 30t`), loại trừ `battojutsu` / `uchigatana_sheath_dash`.
    - Riêng entity namespace `tkvm_undead:*`: **`Math.max(1.0f, rawTotal / cap)`** (`cap = 1.00s` thường / `1.45s` cho 4 con nặng `reaper`, `ironclad_zombie`, `landsknecht_skeleton`, `brute_skeleton`) để `mobs_epicfied` không bóp xuống `0.40x–0.60x`.
- **Sửa:** `mixin/SquadAttackSpeedMixin.java` (`priority = 500`, truyền `orig` vào `MobSkillSpeedHelper.computeMinSpeed`).
- **Sửa AI `tkvm_undead:brigandine_zombie`:** gộp 3 mục `wander` trùng lặp (`weight: 125`, `z_axis: -0.1` lùi ra xa) thành 1 mục (`weight: 25`, `wander: 20`, `z_axis: 0.3`).
- **Kiểm chứng (`e2e_test/reports/tkvm-undead-audit-20270101/`):**
  - **Chạy trên JAR `40e6f199b897`** (chưa re-run riêng trên `3a65f0bd4510` vì phần sửa sau đó chỉ là `mobai` digger): **12/12 PASS**, `audit_test_evidence.py` **`PASS`** (`Scope: case-evidence`, `0` ngoại lệ ẩn).
  - `brigandine_zombie`: từ **`0 hit / 100% idle`** → **`47 hit (705 dmg), 0.80s–0.95s`**.
  - 4 con nặng: `reaper` `6.00s → 1.27s–1.40s`, `brute_skeleton` `4.49s → 1.19s–1.40s`, `ironclad_zombie` `4.25s → 1.33s–1.45s`, `landsknecht_skeleton` `3.55s → 1.00s–1.40s`.
  - 8 con thường: **`0.40s–0.95s`** (`maxTicks <= 19t`).

### 2. Cơ chế phát vũ khí & giáp mới theo ngày ingame (`mob_equip_core.js` + `awakenedmobs-common.toml`)
- **Vũ khí (9 moveset `mobs_epicfied`, tỉ lệ `1/9`):** `fist`, `sword`, `greatsword`, `tachi`, `longsword`, `dagger`, `spear`, `uchigatana`, `axe`. Ngày 1–5 (`day < 5`): chỉ **Sắt** (`+ uchigatana / fist`). Ngày 6+ (`day >= 5`): **`iron / diamond / netherite`** ngang nhau. Giữ nguyên `bowChance`, `tntOffhandChance`, và không ghi đè `MAINHAND` / `OFFHAND` đã có sẵn.
- **Giáp (36 bộ full 4 món, bỏ endgame):** 6 bộ vanilla + 30 bộ `fantasy_armor` (base `+0`; **loại trừ** `avaritia:infinity`, `essence:wither`, `efn:duskfire/ruinfighter`, `aquaculture:neptunium`, `geckolib:*`).
  - Ngày 1–5 (`day < 5`): mũ `100%`, áo/quần/giày `10%` mỗi khe (chỉ `leather / chainmail / iron / golden`).
  - Ngày 6–9 (`day 5..8`): mũ `100%`, **`50%` full bộ** (còn lại `30%`/khe), 36 bộ ngang nhau.
  - Ngày 10+ (`day >= 9`): **`100%` full bộ**, 36 bộ ngang nhau.
- **Xung đột đã phát hiện & tắt:** `awakenedmobs-common.toml` trước đó tự phát vũ khí/giáp (`weaponChance = 0.5, armorEnabled = true, armorChance = 0.5`) làm hỏng phân bố Ngày 2 và ghi đè đồ test; đã tắt `0.0 / false / 0.0`.
- **Phạm vi & drop:** giữ `dropChance = 0.0` toàn bộ, bỏ qua `tkvm_undead:*`, `easy_npc:*`, `epic_mobs:*`, `guardvillagers:*`, `squad_ally`, và giữ nguyên đồ có sẵn.

### 3. Nâng cấp zombie đào tường (`MobAiConfig.java`, `MobAiEvents.java`, `MobAiGoals.java`)
- `DIG_TOOL_GIFT_CHANCE`: `0.05 → 0.20` (**20%**), đặt `minecraft:iron_pickaxe` vào **`OFFHAND`** với **`setDropChance(OFFHAND, 0.0f)`** (không chiếm tay chính).
- Mở rộng `UNDEAD_SIEGERS` từ `10` → **`30` mob undead** (`minecraft` 10 + `unique_mobs` 16 + `variantsandventures` 4).
- `BlockDigGoal`: thêm `ACTIVE_DIG_BLOCKS` — khi mob #1 đang đập khối trên (`eyeFront`), mob #2 tự chọn khối dưới (`footFront`) để mở cửa dọc **`1×2`** thay vì đập trùng/đập ngang; không swap mất vũ khí tay chính khi đã có cúp tay phụ (vung `OFF_HAND`).

### 4. Kiểm chứng mới nhất (`e2e_test/reports/mob-equip-audit-20270101/`, JAR `3a65f0bd4510`)
- **5/5 PASS**, `audit_test_evidence.py` **`PASS`** (`Scope: case-evidence`, `0` ngoại lệ ẩn):
  - `EQUIP-DAY2` (`N=60`): mũ `100%`, áo/quần/giày **`10.0%`**, `4` bộ thấp, `iron: 50`, `fist: 10`, `diamond/netherite: 0`, cúp tay phụ `10/60 (16.7%)`, **`nonZeroDrop: 0`**.
  - `EQUIP-DAY7` (`N=80`): mũ `100%`, full bộ **`51.3%`**, **`36/36`** bộ, `iron: 21`, `diamond/netherite: 51`, cúp tay phụ `13/80 (16.3%)`, **`nonZeroDrop: 0`**.
  - `EQUIP-DAY12` (`N=60`): full bộ **`100%`**, **`36/36`** bộ, `iron: 26`, `diamond/netherite: 27`, cúp tay phụ `12/60 (20.0%)`, **`nonZeroDrop: 0`**.
  - `EQUIP-NEG-PRESERVE`: **PASS** (`wooden_shovel`, `leather_chestplate`, `tkvm_undead:iron_maul`, `head=air` giữ nguyên).
  - `EQUIP-DIG-VERTICAL`: **PASS** (`upperBlock=air`, `lowerBlock=air`, `sideLeft=cobblestone`, `sideRight=cobblestone`).

### Chưa kiểm chứng / Gợi ý cho Codex kiểm toán độc lập
- **Chưa chạy lại `tkvm-undead-audit-20270101` và `moveset-audit-20270101` trên JAR cuối `3a65f0bd4510`** (`tkvm` chạy trên `40e6f199b897`; `moveset` chạy trên `3ceb33505f0a` trước khi chỉnh `greatsword`/`uchigatana` và thêm `accessor == null` guard).
- **Chưa mở Prism client thật** để kiểm tra: fix NPE `accessor == null`, hiển thị 30 bộ `fantasy_armor` trên zombie/skeleton, động tác cầm/vung cúp tay phụ khi đào, cảm giác tốc độ `greatsword`/`uchigatana`/`tkvm_undead` in-game, và tooltip nút S2 tách đôi.
- **Biên `day` chưa test từng cặp sát biên (`day = 4 vs 5`, `day = 8 vs 9`)** — hiện mới test Ngày 2 (`day=1`), Ngày 7 (`day=6`), Ngày 12 (`day=11`).
- **Chưa kiểm `ACTIVE_DIG_BLOCKS` khi mob chết/unload giữa chừng lúc đang đào** (đã release trong `stop()`, nên kiểm `onLivingDeath` nếu `stop()` không kịp chạy hoặc chunk unload).
- **Chưa test `unique_mobs` / `variantsandventures` thực tế nhận `iron_pickaxe` tay phụ và đào tường** (mới test trên `minecraft:zombie`).
