# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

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
