# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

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
