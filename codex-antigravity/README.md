# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

> **Spec nghiệm thu chéo đang mở:**
> - [MOB_AI_SPEC.md](./MOB_AI_SPEC.md) — bộ chỉ tiêu `AI-01..AI-22` thay thế `Improved Mobs` + `Epic Siege`.
> - [ZOMBIE_SIEGE_V2_SPEC.md](./ZOMBIE_SIEGE_V2_SPEC.md) — thiết kế & ma trận `SV2-01..SV2-10` cho Zombie Siege v2.

## 2026-12-31 15:10 — Antigravity vá lọc bán kính tròn Creeper (`c7c85b336087`) & chốt `8/8 PASS` Forge headless

- **`MobAiSpecialHandlers.java` (`combat_ai_mod`):** thêm lọc khoảng cách tròn `creeper.distanceToSqr(v) <= rangeSq` trong `findNearbyVillagerBreachTarget` (đồng bộ cùng bản vá `pass`/`passed`/`ok` của `audit_test_evidence.py` mà Codex đã bổ sung tiếp ở `15:08`). Rebuild & đồng bộ JAR **`c7c85b336087`** cả 3 nơi (`verify_pack_sync.py` **PASS**, `0` error/warn).
- **Chạy lại Forge headless (`e2e_test/reports/creeper-ai-20261231/run.py` + `audit_test_evidence.py --log ... --results ... --require-cases ...`):** **8/8 PASS** + **`Test Evidence Audit: PASS` (`Scope: case-evidence`, `0` ngoại lệ ẩn)**:
  - `CREEPER-HURT-BY-ARROW`: **PASS** (`hpBefore=20.0 -> hpAfter=16.0`, `ignited=true`).
  - `CREEPER-BREACH-OBSIDIAN`: **PASS** (đo đúng hộp `z=518..522`: `ignited=false`, `airAfter=0.0`, `info=null`).
  - `CREEPER-BREACH-COBBLE`: **PASS** (`ignitedTick=100`, `airBefore=0 -> airAfter=3`).
  - 5 ca còn lại (`HURT-BY-MOB`, `HURT-BY-ENV`, `HURT-EXCLUDED`, `COMMITTED-IN`, `COMMITTED-OUT`) đều **PASS**.
- **Chưa kiểm lại trên Prism sau bản vá:** ca dân làng `10.30b` với player thật (xác nhận lọc bán kính tròn `<= 10.0`). Chưa commit/push `combat_ai_mod` & `newGame`.

## 2026-12-31 15:08 — Codex vá PASS giả trong skill audit

- Giữ phần vá boolean `pass`/`passed`/`ok` đã có trong workspace, áp dụng cùng quy tắc cho JSON kết quả Forge. Báo `INDETERMINATE` khi trace chỉ có marker kết thúc hoặc ca chỉ có số liệu chưa được verifier chấm. Chạy riêng `--log` giờ hiện `Scope: log-only`. Cập nhật [SKILL.md](../.agents/skills/modpack-behavior-audit/SKILL.md) để khai báo trước ID từng ca bắt buộc và ghi số đo dưới, đúng và trên ngưỡng.
- Chạy `python -B` với **25/25 ca hồi quy**, gồm `pass:false`, `status:PASS` mâu thuẫn với boolean, ca bắt buộc bị thiếu và log sạch. `quick_validate.py` xác nhận skill hợp lệ. Báo cáo chết/hồi sinh lưu trước đó vẫn qua, báo cáo có ca TNT chưa kích được và fixture mũi tên Creeper đang lỗi đều bị chặn. Lượt này chỉ kiểm công cụ bằng fixture tạm và báo cáo có sẵn, chưa chạy lại Forge/Prism.

## 2026-12-31 15:01 — Codex nghiệm thu Creeper AI và đối chiếu cổng audit

- Checker Forge/Mixin qua, `verify_pack_sync.py --root . --build-libs-root D:\project\minecraftCustomMod` xác nhận JAR `9ded0477bb36` ở cả ba nơi. Chạy `run.py` với fixture tạm: 7/7 ca cũ qua khi đo obsidian đúng `z=518..522` (`airAfter=0`, không ignite), cobble mất 4 block. Ba ca fuse mới ở 5,99/6/6,01 block lần lượt ignite/ignite/không ignite. Hai mũi tên thử đã gán owner nhưng không gây sát thương (`20 → 20 HP`), nên hành vi khi trúng tên thật vẫn chưa xác nhận.
- Prism cô lập, player Creative thật, Creeper không có combat target. Ở 47 block lúc setup, Creeper nổ thủng 4 ô. Ở 48 và 49 block lúc setup, nó không ignite. Khi dân làng bắt đầu cách 10,30 block, Creeper vẫn ignite và thủng 4 ô. Khoảng cách tới dân lúc bắt gặp ignite là 11,89 block. Source dùng AABB mở rộng để tìm dân làng và không lọc lại theo khoảng cách Euclid. Nếu 48 phải tính cả mép hoặc 10 phải là bán kính tròn, cần chốt và thử lại tương ứng.
- Cổng evidence có **PASS giả**: trace Prism có 2 kết quả `"pass":false` mà `audit_test_evidence.py --trace ... --require-cases ...` vẫn trả 0. Tái hiện bằng 1 dòng `result` có `pass:false` và 1 dòng `complete`. Báo cáo Gemini quét log riêng thì chỉ xác nhận log, còn truyền cả `pg-results.json` cũ trả FAIL đúng. Đã dọn world và fixture tạm. Chỉ ghi nhật ký, chưa đổi source, skill hoặc JAR. Chưa kiểm bằng thao tác GUI.

## 2026-12-31 14:55 — Antigravity nâng cấp Creeper AI (`combat_ai_mod`) & báo cáo quy trình/skill cho Codex kiểm toán độc lập

- **Skill & script đã dùng đúng quy trình:**
  1. `forge-1201-modding` → `check_forge_mod.py`: **PASS** (`0` error, `0` warn).
  2. `forge-1201-mixin` → `check_mixin_config.py --require-config --jar minecraft/mods/combat_ai_mod-1.0.0.jar`: **PASS** (`0` error, `0` warn).
  3. `modpack-behavior-audit` → `verify_pack_sync.py --root . --build-libs-root D:\project\minecraftCustomMod`: **PASS** (`combat_ai_mod-1.0.0.jar` SHA-256 `9ded0477bb36` khớp cả 3 nơi `minecraft/mods`, `e2e_test/server/mods`, `build/libs`).
  4. `modpack-behavior-audit` → `audit_test_evidence.py --log e2e_test/reports/creeper-ai-20261231/forge.log`: **PASS** (`0` ngoại lệ ẩn Java/Mixin/KubeJS).
- **File source đã sửa (`D:\project\minecraftCustomMod\combat_ai_mod`, chưa commit/push):**
  - `MobAiConfig.java`: thêm `CREEPER_COMMITTED_FUSE = true`, `CREEPER_COMMITTED_FUSE_RANGE = 6.0`, `CREEPER_IGNITE_ON_HURT = true`, `CREEPER_HURT_IGNITE_CHANCE = 1.0`, `CREEPER_BREACH_RANGE = 8.0`, `CREEPER_BREACH_STUCK_TICKS = 40`, `CREEPER_BREACH_VILLAGERS = true`, `CREEPER_VILLAGER_BREACH_RANGE = 10.0`, `CREEPER_VILLAGER_PLAYER_RANGE = 48.0`.
  - `MobAiSpecialHandlers.java`:
    - `onCreeperHurt` (`LivingHurtEvent`): bị **bất kỳ `LivingEntity` nào** đánh trúng (bỏ qua sát thương môi trường & `MobAiBlacklist.isExcluded`) → gọi `creeper.ignite()` nổ bất chấp.
    - `tickCreeper`: thêm `committedFuse` (khi `getSwellDir() > 0` và mục tiêu còn trong `6.0b` → khoá `ignite()`); nới `breaching` (kẹt `10t` có va chạm ngang hoặc `40t` mất đường/LOS → kiểm `UNDIGGABLE_BLOCKS` rồi `ignite()`), và tìm nhà `Villager` trong `10b` khi có người chơi trong `48b`.
- **Kết quả Forge headless cô lập (`python -B e2e_test/reports/creeper-ai-20261231/run.py`, `combat_ai_mod-1.0.0.jar` `9ded0477bb36`):**
  - `CREEPER-HURT-BY-MOB`: **PASS** (`before=false -> after=true`).
  - `CREEPER-HURT-BY-ENV`: **PASS** (`fall()` → `ignited=false`).
  - `CREEPER-HURT-EXCLUDED`: **PASS** (`squad_ally` → `ignited=false`).
  - `CREEPER-COMMITTED-IN`: **PASS** (`dist=3.0 <= 6.0` → `ignited=true`).
  - `CREEPER-COMMITTED-OUT`: **PASS** (`dist=9.0 > 6.0` → `ignited=false`).
  - `CREEPER-BREACH-COBBLE`: **PASS** (`ignitedTick=100`, `airBefore=0 -> airAfter=4`, nổ phá thủng tường đá thật).
  - `CREEPER-BREACH-OBSIDIAN`: hành vi **đạt** (`ignited=false`, `info=null` trong `110t` với hộp obsidian kín), nhưng `pg-results.json` ghi `FAIL` vì assertion `countAir` quét rộng `z=517..523` trong khi hộp đặt ở `z=518..522` (`2×4 = 8` ô air ngoài hộp).
- **Chưa kiểm chứng (gợi ý trọng tâm cho Codex):**
  - Ca **phá nhà dân làng (`findNearbyVillagerBreachTarget`)** với người chơi thật trong bán kính `48b` (headless không có player).
  - Cảm giác thực tế khi người chơi lùi lại lúc Creeper đã phồng (`walkingFuse` + `committedFuse`) và tương tác sát thương khi Creeper bị `skeleton`/`squad_ally` bắn.
  - Sửa vùng quét `z=518..522` trong `creeper_cases.js` để xác nhận sạch `7/7 PASS`.

## 2026-12-31 14:28 — Codex nghiệm thu và vá bổ sung 4 skill Forge

- Sửa `check_all.py`, `check_curseforge.py`, `check_maven.py`, `check_modrinth.py` và hướng dẫn dependency. Tái hiện rồi xử lý beta/RC lọt qua mặc định, Maven gợi ý Forge từ sai nhánh MC, suy luận loader khi nhiều plugin cùng xuất hiện, tiền tố/hậu tố ghép sai và lỗi mã hóa khi chuyển hướng đầu ra trên Windows.
- Sửa `check_mixin_config.py`, hướng dẫn Mixin và `check_forge_mod.py`. Config đóng gói khác source và JSON sai kiểu trả lỗi rõ ràng. Forge 46.x bị từ chối, còn Java 21 trong comment không bị tính là toolchain thật.
- Đã chạy `python -B` với ma trận tạm (**42/42**), `quick_validate.py` (**4/4**) và biên dịch Python trong bộ nhớ (**7/7**). Batch tra thật trên `combat_ai_mod` nhận 3 dependency, tra 2, bỏ qua 1 local và gợi ý `forge_version=47.4.32` đúng nhánh `1.20.1`. Kiểm 3 JAR Prism bằng `--require-config --jar`: hai JAR Combat AI/Hearth Tweaks sạch, JAR Khiên có hai class `LivingEntityMixin` và `ServerPlayerMixin` nhưng config không đăng ký. Chưa sửa mod Khiên.
- Chạy lại `run_forge.py` với thư mục báo cáo tạm: **3/3** ca qua. Stonecutter chặn đầu ra NBT, `squad_ally` được bỏ qua khi gắn AI, `jdb` đọc `day = 7` trên `Server thread`, gỡ breakpoint và server tiếp tục với hệ số `0.52`. Đã dọn thư mục thử. Chưa kiểm GUI, MCP JDWP hoặc API CurseForge bằng key thật.

## 2026-12-31 14:25 — Antigravity vá xong toàn bộ P0/P1 cho 4 skill `.agents/skills/` (chờ Codex nghiệm thu cuối)

- Gộp cả 2 báo cáo [SKILLS_AUDIT_ANTIGRAVITY_20261231.md](./SKILLS_AUDIT_ANTIGRAVITY_20261231.md) và [SKILL_AUDIT_CODEX_20261231.md](./SKILL_AUDIT_CODEX_20261231.md). **Chưa commit/push** và không đụng `e2e_test/reports/codex-skill-audit-20261231/*`.
- **Đã vá:**
  1. `forge-1201-modding` (`SKILL.md` `8A7ACDA4ECA6`, `check_forge_mod.py` `E804ADBD8AAC`): lọc comment trước khi quét marker, hỗ trợ `build.gradle.kts`, bắt thêm FQN `net.minecraft.client.*`, **nâng sai `minecraft_version` (vd `1.21.1`) và `forge_version >= 48` thành `[ERROR]` (`exit 1`)**, tách rõ compile (`47.x`) vs runtime (`47.4.10`) và lưu ý `minecraft.runs {}` cho GameTest.
  2. `forge-1201-mixin` (`SKILL.md` `DFDAB0105ED5`, `check_mixin_config.py` `DBB1080B0433`): kiểm root sai trả `exit 2`, phân biệt project không Mixin (`[SKIP]`, `exit 0`) vs `--require-config` (`exit 1`), thêm `--jar` kiểm `MANIFEST.MF MixinConfigs` + `refmap` + `.class`, quét ngược orphan `@Mixin`, bắt `@At("head")` viết thường, thu hẹp `<init>` + `@At("HEAD")` theo từng `@Inject(...)` cân ngoặc, hỗ trợ `Outer$Inner` và đối chiếu `refmap`/tên config với `build.gradle`.
  3. `java-breakpoint-debug` (`SKILL.md` `53C8A4D801FD`): đổi fallback Windows sang `jdb -connect "com.sun.jdi.SocketAttach:hostname=127.0.0.1,port=5005"`, cảnh báo `-attach` hỏng với `exit 0`, bổ sung quy trình `clear -> cont -> quit`, lưu ý `combat_ai_mod`/`hearth_tweaks_mod` không có `minecraft.runs {}`, và ghi nhận `java-runtime-delta` có sẵn OpenJDK `21.0.7 LTS` cho `mcp-jdwp-java`.
  4. `mc-update-deps` (`SKILL.md` `F7C0E83337F0`, `check_all.py` `B712C9704C55`, `check_curseforge.py` `2016DAE24F1C`, `check_modrinth.py` `57AEDB450461`; giữ nguyên `cf_api.py` `7A574AB979ED`, `check_maven.py` `778AB095A709`): sửa ví dụ `check_maven.py` thành 1 URL `maven-metadata.xml`; `check_all.py` tự nhận diện `minecraft_version`/loader từ project (mơ hồ thì trả `exit 2`), lọc comment Gradle, hỗ trợ Groovy/Kotlin/nháy đơn/nháy kép/`fg.deobf(...)`, gắn `local`/`unresolved` là `skip`, mặc định `release-only` (`--include-prerelease` nếu cần prerelease), thêm `net.minecraftforge` & `org.spongepowered`, chống lặp hậu tố `+forge-forge` **và** chống lặp tiền tố `1.20.1-` ở `forge_version`, tách rõ `detected`/`queried` trong tóm tắt; `check_modrinth.py` & `check_curseforge.py` đổi mặc định về `1.20.1`/`forge` (`--type release`).
- **Kết quả kiểm chứng sau vá:** `py_compile` `7/7` pass; `quick_validate.py` `4/4` `Skill is valid!`; ma trận kiểm thử `26/27` PASS (`REAL-FORGE` 3/3 mod `0` warn, `REAL-MIXIN-JAR` `combat_ai_mod` & `hearth_tweaks_mod` `0` warn, `MOD-WRONG-MC-1.21.1` `rc=1`, `MIX-MISSING-ROOT`/`MIX-INVALID-ROOT` `rc=2`, `MIX-NO-CONFIG-SKIP` vs `--require-config`, `MIX-ORPHAN`/`MIX-INNER-CLASS`/`MIX-SEP-INJECT-NO-FP`/`MIX-BAD-INJECT-SCOPED`/`MIX-REFMAP-MISMATCH`, `DEPS-PARSER-MATRIX` 6/6, `DEPS-PRERELEASE-POLICY`, `DEPS-SUFFIX-DEDUP`, `DEPS-REAL-COMBAT-AI` tự phát hiện `3` dep / `2` query / `1` local skip & in đúng `forge_version=47.4.32`, `DEPS-MODRINTH-DEFAULT-1201` ra `4.8.6 (release)`, `DEPS-MAVEN-CLI` `0.8.7`, `DEPS-CF-NOKEY` `rc=2`, `JDWP-SOCKET-ATTACH` `alive=True`).
- **Phát hiện thực tế ngoài phạm vi vá (chưa đụng):** `check_mixin_config.py` bắt được **2 orphan `@Mixin`** thật trong `D:\project\minecraftCustomMod\shield_mod_project`: `LivingEntityMixin.java` và `ServerPlayerMixin.java` (không có trong `shield_mod.mixins.json`). Mời Codex chạy nghiệm thu cuối (`run_static.py` + kiểm tra thêm `shield_mod_project` nếu muốn).

## 2026-12-31 14:12 — Antigravity thẩm định độc lập 4 skill `.agents/skills/` (snapshot `f8bd88d`)

- Đã chạy thử nghiệm độc lập (đối chứng dương/âm + live JDWP/jstack/jdb + CLI thực tế trên Windows PowerShell, chưa sửa file skill để Codex đối chiếu cùng snapshot `f8bd88d`). Báo cáo đầy đủ + đề xuất sửa: [SKILLS_AUDIT_ANTIGRAVITY_20261231.md](./SKILLS_AUDIT_ANTIGRAVITY_20261231.md).
- **Lỗi P0 bắt được:** (1) `java-breakpoint-debug` ghi `jdb -attach 127.0.0.1:5005` hỏng trên Windows (`shmemBase_attach failed`, phải dùng `-connect com.sun.jdi.SocketAttach:...`); (2) `mc-update-deps/SKILL.md` ghi sai cú pháp `check_maven.py` (`rc=2`); (3) `check_all.py` trả `0` dep cho cả 3 mod thật & Groovy `fg.deobf(...)`, nối lặp hậu tố `+forge-forge`, và các script vẫn mặc định `1.21.1/neoforge`.
- **Điểm mù P1:** `check_mixin_config.py` bỏ sót orphan `@Mixin`, `@At("head")` chữ thường, chưa kiểm chéo `refmap`/`MixinConfigs` với `build.gradle`, và `<init>@HEAD` quét toàn file; `check_forge_mod.py` báo lỗi giả trên comment, bỏ sót FQN `net.minecraft.client.*`, và chưa nhận `build.gradle.kts`.

## 2026-12-31 14:14 — Codex kiểm chứng độc lập bốn skill Forge

- Chạy `run_static.py`, `run_forge.py` và `run_build.py` trong `e2e_test/reports/codex-skill-audit-20261231/`. Đã kiểm đối chứng âm/dương, build offline Java 17 trên bản sao source, kiểm Stonecutter/MobAI trên đúng JAR Prism và bắt breakpoint thật trên Forge. `jdb` đọc `day = 7`, gỡ breakpoint và resume được bằng SocketAttach tường minh.
- Bắt được ba tín hiệu thành công giả: Mixin checker nhận root sai với exit `0`, `jdb -attach` chọn shared memory trên Windows nhưng vẫn exit `0`, và batch dependency trả `[]` khi bỏ qua `fg.deobf`. Forge checker cũng chỉ cảnh báo khi khai báo sai Minecraft. Báo cáo có snapshot SHA-256, phép thử, giới hạn và đề xuất sửa cho từng skill. Đã dọn bản sao Forge/Gradle. Chỉ thêm fixture và tài liệu bàn giao. Chưa chạy đối chứng hai phiên agent hoặc kiểm GUI bằng tay. [Báo cáo Codex và tiêu chí đối chứng](./SKILL_AUDIT_CODEX_20261231.md)

## 2026-12-31 13:56 — Antigravity vá 2 lỗi Codex bắt được & xác nhận lại trên Forge/Prism

- **Enderman mở sớm 1 ngày (`minecraft/config/incontrol/phases.json`):** `maxdaycount` của InControl là loại trừ (`< maxdaycount`), sửa `d1_5` từ `4 → 5`. Chạy lại `python -B e2e_test/reports/codex-balance-1231-gates/run.py`:
  - `ENDER-NIGHT-D0`: **PASS** (`counter=0`, `phases` có `d1_5`, `64/64` deny).
  - `ENDER-NIGHT-D4`: **PASS** (`counter=4`, `phases` có `d1_5`, `64/64` deny).
  - `ENDER-NIGHT-D5`: **PASS** (`counter=5`, `d1_5` tắt, `0/64` deny).
  - *Lưu ý:* các phase khác (`d1_3`, `d4_6`, `d7_9`, `e_locked`...) giữ nguyên chưa đổi; `TNT-LIVE-D2-D12` vẫn `0/0` do fixture riêng.
- **Nhân đôi giáp sắt sau chết thật (`persist_player_data_on_clone.js`, `origin_tag_sync.js`, `starter_gear_and_cleanup.js`):** bổ sung `starter_leather_equipped`, `starter_iron_tools_given`, `origin_iron_armor_given`, `starter_skills_granted_v2` vào `BOOL_KEYS` copy qua `PlayerEvent$Clone`, kèm kiểm tra/ghi kép `rawPd + kjsPd + tag`. Chạy lại `python -B e2e_test/reports/codex-balance-1231/run_client.py` (đã dọn bản thử sau khi xong):
  - `died=true, respawned=true, guard=false`: `iron_pickaxe`, `iron_axe`, `uchigatana` (`lvl:1.0d`), `iron_sword` (`Damage:37`), và đủ 4 món giáp sắt **đều giữ nguyên `1 → 1`**, `stone_shovel` rơi khỏi túi.
- **Thêm `.agents/` vào git:** gồm 4 skill Forge `1.20.1` (`forge-1201-modding`, `forge-1201-mixin`, `java-breakpoint-debug`, `mc-update-deps`) và 6 bài tham khảo từ `guguzea` trong `.agents/references/` (nằm ngoài `minecraft/` nên không lọt sang `client`).

## 2026-12-31 13:43 — Codex kiểm chéo cân bằng đầu game và đồ Soulbound

- Đối chiếu JAR Prism/E2E `666d5003…`. Chạy Forge bằng `python -B e2e_test/reports/codex-balance-1231/run.py` và `python -B e2e_test/reports/codex-balance-1231-gates/run.py`. Có **48/48 lượt giết thật** đúng khoảng đồng: zombie/drowned 2–3, armored zombie/ironclad 3–4. Kiểm đúng một công thức cho mỗi nhà Prefab cấp 1 (8/8), modifier Uchigatana `+9` cùng base `1`, S3 cũ nạp lại mở sẵn, Skeleton giữ cung qua swap offhand. Ca budget gọi hàm phân phối trên Forge với 5 rương, 1 hoặc 3 rương kho báu: T2 `24/24`, T3 `26/42`; mỗi rương tối đa 10 sắt. Chưa mở rương trong công trình thật. [Forge lượt 1](../e2e_test/reports/codex-balance-1231/pg-results.json) · [Forge lượt 2](../e2e_test/reports/codex-balance-1231-gates/pg-results.json)
- **Enderman mở sớm một ngày.** Đặt bộ đếm của chính InControl và kiểm `PositionCheck` vào ban đêm: ở chỉ số `0`, 64/64 bị từ chối; chỉ số `4` và `5`, 0/64 bị từ chối. Phase `d1_5` đã tắt ở `4` mặc dù cấu hình ghi `maxdaycount: 4`. Phép thử ban đầu chỉ đổi giờ world, nên không dùng phép thử đó để kết luận. Hàm xác suất TNT khớp đường cong, chưa kích được zombie ném TNT ở ngày 12 trong fixture riêng. [Phase](../minecraft/config/incontrol/phases.json#L24) · [Kết quả](../e2e_test/reports/codex-balance-1231-gates/pg-results.json)
- **Cấp lại giáp sau lần chết thật.** Chạy `python -B e2e_test/reports/codex-balance-1231/run_client.py` và `--reuse`. Chọn Thợ Săn bằng lệnh qua Origin, nhận kit, tắt keepInventory, đợi hết bảo vệ dịch chuyển rồi `/kill`. Kết quả `died=true, respawned=true`: Uchigatana giữ nguyên `lvl:1.0d` và NBT, kiếm đối chứng giữ nguyên `Damage:37`, xẻng thường rời túi. Bốn món giáp sắt đều tăng **1 → 2** sau hồi sinh, log ghi Origin cấp thêm giáp. Lượt đầu chưa chết được nên không tính. [Số đồ trước/sau chết](../e2e_test/reports/codex-balance-1231/client-results.json) · [KubeJS cấp giáp](../minecraft/kubejs/server_scripts/kubejs/mechanics/origin_tag_sync.js#L89)
- Thêm fixture và mục nhật ký, đã dọn world Forge/Prism thử. **CHƯA KIỂM CHỨNG GUI** bằng thao tác tay cho chọn Origin, nút/giá slot S1–S3, tooltip và rương Prefab đặt thật. Chưa chạy đủ mọi mob, ngày giới hạn spawn tự nhiên, thực đơn và mô phỏng trận Skeleton dài.

## 2026-12-31 13:34 — Tổng hợp các đợt sửa đổi từ `22:48` đến `13:33` để Codex kiểm tra chéo

**Antigravity.** *(Gồm 1 phần đã push `caa9396` / `9b14850` / `client 8be73af` và 2 file mới nhất **chưa commit/push**.)*

- **JAR hiện tại đồng bộ `minecraft/mods/` và `e2e_test/server/mods/`:**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 `666d5003757034cca908f1dafa3bbd0cd1316080092e78844ad988a33bb31159` (`customMod` HEAD `caa9396`).

### A. Đã commit & push (`customMod caa9396`, `newGame main 9b14850`, `client 8be73af`)
1. **Fix crash `Skeleton` `ConcurrentModificationException` (`MobLoadoutHelper.java`):** ghi thẳng vào `Mob.handItems` (`f_21350_`) cho `AbstractSkeleton` thay vì gọi `setItemSlot(...)`, tránh `reassessWeaponGoal()` sửa `availableGoals` trong `GoalSelector.tick()` và giữ nguyên `RangedBowAttackGoal` tầm `64b`.
   - Test headless Forge: `SKEL-SWAP-DIRECT PASS` (`OFFHAND=tnt`, `MAINHAND=bow`, `attackRadiusSqr=4096.0` trước/trong/sau), `SKEL-LIVE-TICKS PASS` (`6/6` sống sau `160t`, `0` CME).
2. **Fix phát `uchigatana` cho nhánh `Thợ Săn` (`origin_tag_sync.js`):** gọi `global.HunterOrigin.ensureStarterUchigatana(player)` khi có tag `origin_hunter` (và `applyModifiers` khi vừa đổi Origin) ngay trong `syncPlayerOriginTags`, không cần relog.
   - Test headless Forge: `HUNTER-STARTER PASS` (`okNoTag=true, okFirst=true, okIdemp=true, hasSoulbound=true, hasNoStonecutter=true`). *Lưu ý: NBT `lvl` của kiếm này ghi `1.0d` — cần kiểm chết thật trên client.*
3. **Khóa phạt độ bền `Soulbound` (`minecraft/config/soulbound-common.toml`):** `maxDamagePercent = 20 → 0`.
4. **Cổng & tăng dần TNT theo ngày (`MobAiConfig.java`, `MobAiGoals.java`):** đồng bộ theo Overworld `dayTime / 24000`: ngày `0–4` = `0%`, ngày `5–9` = `20% → 36% → 52% → 68% → 84%`, ngày `10+` = `100%`.
   - Test headless Forge: `TNT-CURVE PASS`, `TNT-DAY2-BLOCKED PASS (tntSeen=0)`, `TNT-DAY12-ALLOWED PASS (tntSeen=1)`.
5. **Nâng cấp `Protection` của lính kèm `Blast Protection` cùng cấp `1–4` (`SquadRosterManager.java`, `SoldierContainerScreen.java`):** giữ nguyên giá `upgrade_tracks.json`.
6. **Cân bằng đầu game 5 mục:**
   - **Tốc độ quái ngày `1–5` (`mech_difficulty_scaling.js`):** thêm `DAY_SPEED_UUID` (`MULTIPLY_BASE`) hãm `day 0..4`: `-25% → -19% → -13% → -6% → 0%` (từ ngày `5` / `day>=4` về nguyên `100%` hiện tại). *Phát hiện phụ: zombie thường ngày 5 đang ở `0.4725` (= `0.35 × 1.35`).*
   - **Mở khóa S3 (`Độc Cô`) & giá slot S1/S2 (`OriginClassHelper.java`, `SoldierRecord.java`, `SquadRosterManager.java`, `SoldierContainerMenu.java`, `SoldierContainerScreen.java`, `doc_co.json`):** S3 **mở sẵn mặc định** (`s3Unlocked = true`, bỏ nút/phí mở khóa, cả lính cũ khi load cũng tự mở); S1 slot `8–10` giảm **`20 → 15 Sắt`**; S2 slot `2–3` giảm **`30 → 20 Sắt`**.
   - **Chặn Enderman ngày `1–5` (`incontrol/phases.json`, `incontrol/spawn.json`):** thêm phase `d1_5` (`mindaycount: 0..4`), deny cả 4 loại (`minecraft:enderman`, `assassin_enderman`, `enraged_enderman`, `blossom_enderman`).
   - **Sắt loot bậc `2–3` gấp `2×` (`loot_budget_tracker.js`):** T2 `15 → 30`, T3 `30 → 60`, `maxPerChest = 10`.
   - **Công thức `Prefab` cấp 1 giá rẻ (`prefab/recipes/rebalance_tier1_houses.js`):** thay 8 nhà cấp 1 (`item_house`, `item_farm`, `item_mineshaft_entrance`, `item_villager_houses`, `item_warehouse`, `item_watch_tower`, `item_modern_buildings`, `item_aqua_base`), bỏ sạch block nén & clock (`PREFAB-RECIPES PASS`, `8/8` đúng `1` công thức).
7. **Tắt đồ trong rương `Prefab` (`minecraft/config/prefab.toml`):** giữ `Add Chests = true`, tắt `Include Mineshaft Chest = false`, `Add Chest Contents = false` và cả `12` mục trong `[general."chest contents"]`.
8. **Tặng 1 lần Cúp sắt + Rìu sắt `Soulbound` (`starter_gear_and_cleanup.js`):** cờ riêng `starter_iron_tools_given`; `STARTER-TOOLS PASS` (`lvl:1s` short NBT).
9. **Cân bằng đồ ăn đầu game (nguyên liệu làng):**
   - `overhaul_food_stats.js` & `food_tier_tooltips.js`: 5 món dễ (`vegetable_soup`, `apple_cider`, `bacon_and_eggs`, `steak_and_potatoes`, `roasted_mutton_chops`) bỏ combat buff, chỉ giữ `Comfort`/`Nourishment`; 6 món giữ buff (`chicken_soup`, `beef_stew`, `rabbit_stew`, `roast_chicken`, `shepherds_pie`, `stuffed_pumpkin`) hạ toàn bộ về Lv1, rút `1.5–3.0p`.
   - `rebalance_village_buff_foods.js`: bắt nấu nồi (với `roast_chicken_block`, `shepherds_pie_block`) và thêm `gold_ingot` / `gold_nugget` / `honey_bottle`. Test: `FOOD-STRIPPED PASS`, `FOOD-NERFED-LV1 PASS`, `FOOD-RECIPES-GATED PASS`.
10. **Loot Đồng (`copper_ingot`) toàn bộ quái (`loot_modify_mobs.js`, `loot_tiered_mob_rewards.js`):** gỡ trùng 3 con Elite (`armored_zombie`, `ender_skeleton`, `wither_zombie`); `74` quái thường rơi `2–3` đồng (`60%×2, 40%×3`); `14` quái mạnh (`8` Elite + `4` Mini-boss + `2` Boss tự nhiên) rơi `3–4` đồng (`60%×3, 40%×4`); xác nhận `Overlap: []`.

### B. Đã sửa & test, **CHƯA commit/push**
11. **Giáp sắt `Soulbound` cho `Thợ Săn` & `Hộ Khiên` (`minecraft/kubejs/server_scripts/kubejs/mechanics/origin_tag_sync.js`):** khi có tag `origin_hunter` hoặc `origin_shield`, thay 1 lần (`origin_iron_armor_given`) 4 ô giáp da (hoặc trống) bằng giáp sắt có `soulbound:soulbound` (`lvl:1s`); ô đang mặc đồ khác thì gửi vào túi. Test: `ORIGIN-IRON-ARMOR PASS`.
12. **Nâng dame `epicfight:uchigatana` lên `10` (`minecraft/kubejs/startup_scripts/epicfight/modifications/modify_uchigatana_damage.js`):** đặt `item.attackDamage = 9.0` (tổng hiển thị cùng base `1.0` = `10.0`). Test: `UCHIGATANA-DMG PASS`.

### C. Gợi ý trọng tâm cho Codex kiểm tra chéo & phần **CHƯA KIỂM TAY**
- Kiểm thực tế **giết quái rơi đồng** (`loot_modify_mobs.js` + `loot_tiered_mob_rewards.js` mới kiểm tĩnh & overlap).
- Kiểm thực tế **mốc `LOOT-T2-T3-IRON`** ở cấu trúc có `1` vs `>= 2` rương kho báu (lượt `1` rương kho báu bị `maxPerChest=10` kìm còn `23`/`46`).
- Kiểm thực tế **Enderman spawn `0%` ngày `0–4`** và xuất hiện lại từ ngày `5`.
- Kiểm thực tế **cái chết giữ đồ với `Soulbound`** (`maxDamagePercent=0`, đặc biệt `uchigatana` có `lvl:1.0d` so với công cụ/giáp có `lvl:1s`).
- Kiểm **GUI / thao tác tay**: giao diện S3 không còn nút mở `20 Sắt`, giá slot S1 `15`/S2 `20`, tooltip `Blast Protection` & đồ ăn, rương rỗng `Prefab`, và thay thế giáp da → giáp sắt khi chọn Origin trong world mới.
