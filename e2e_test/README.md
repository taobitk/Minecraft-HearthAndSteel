# Kiểm thử modpack newGame

Chạy các lệnh sau từ thư mục instance. Dùng Python 3.10 trở lên. Forge headless cần Java 17 và bộ thư viện Forge 47.4.10 đã cài trong `e2e_test/server/libraries`. Nếu máy dùng Java ở chỗ khác, thêm `--java "C:\đường dẫn\bin\java.exe"`.

```powershell
# Kiểm tra nhanh sau khi sửa script, dữ liệu hoặc thay JAR
python -B e2e_test/run_pack_tests.py

# Kiểm tra nhanh và chạy Forge headless
python -B e2e_test/run_pack_tests.py --headless

# Thêm build/test một dự án mod custom
python -B e2e_test/run_pack_tests.py --headless --java-project 'D:\project\minecraftCustomMod\shield_mod_project'

# Chạy headless rồi làm lần lượt các ca trên client thật
python -B e2e_test/run_pack_tests.py --headless --client
```

Có thể dùng `--java-project` nhiều lần. Gradle build và test mã nguồn ở thư mục được chỉ định. Bài headless dùng JAR hiện đang cài trong instance. Khi cần thử một bản JAR mới build, cài nó vào instance hoặc một bản sao của instance trước khi chạy lại headless.

## Chọn tầng theo việc vừa sửa

| Thay đổi | Chạy gì |
|---|---|
| JSON, Scroll, pool SkillBook, Codex, Origins, config | Lệnh kiểm tra nhanh, rồi headless nếu có thay đổi logic server |
| Chỉ số vũ khí, boss, mob, bảng loot | `--headless` |
| Source Java của mod đang cài | `--java-project <thư mục>` và headless trên JAR cần xác nhận |
| Giáp, thao tác nâng cấp, JEI, màn hình đội hình, multiplayer, animation, HUD | `--client` |
| Worldgen thực, respawn, lưu tiến độ, mở lại world | `--client`, chọn các ca tương ứng trong danh sách |

## Khi chạy client thật

Đóng client cũ trước, chạy lệnh rồi mở lại instance **newGame** từ PrismLauncher khi terminal yêu cầu. Sau khi vào menu chính, nhấn Enter. Dùng world Survival mới dành riêng cho test và bật cheats nếu cần tạo dữ liệu. Mỗi ca in cách làm và kết quả mong đợi. Nhập `p`, `f` hoặc `s` để ghi đậu, lỗi hoặc bỏ qua. Nhập `q` khi muốn kết thúc giữa chừng.

18 ca client có ID ổn định trong [client_cases.json](client_cases.json). Ví dụ, chạy **CLIENT-09 đến CLIENT-12** để kiểm tra Fantasy Armor từ Stonecutter lên +5, enchant, độ bền, tay phụ, set bonus và lỗi NaN. **CLIENT-06** cần người chơi thứ hai. **CLIENT-16** cần world thường và thời gian quan sát spawn. Khi đánh dấu lỗi, ghi lại thao tác, kết quả thật, mod/item ID và tọa độ hoặc seed nếu liên quan.

## Đọc kết quả

Mỗi lần chạy in đường dẫn riêng trong `e2e_test/reports/`. Mở `summary.txt` trước. Runner trả mã thoát 1 nếu có mục FAIL. Các tầng chưa chọn hoặc ca client bỏ qua hiện SKIP.

- **Headless** ghi từng ca vào `forge-cases.txt`. Nếu Forge chết trước khi vào world, xem `forge-runner.log`, `forge-latest.log` và `forge-stdout.log`. Server kiểm thử dùng bản sao thư viện, mod, script và cấu hình, tạo world phẳng tạm và chỉ lắng nghe địa chỉ loopback.
- **Java** ghi output Gradle vào `java-N.log` và lưu XML khi có kết quả unit test. Bộ test khiên hiện dùng Java `main` và được gọi riêng, với kết quả trong `java-N-shield.log`.
- **Client** lưu kết quả do người chạy xác nhận cùng `client-latest.log`. Nếu restart client trong ca cuối và Prism/Minecraft đã nén log phiên trước, runner lưu thêm `client-before-restart.log` khi khớp được phiên.

Kiểm tra tĩnh xác nhận pool Scroll và tham chiếu recipe khớp ở mức dữ liệu nguồn. Dùng ca client để xác nhận GameStages thật sự mở khóa trên người chơi. Headless dùng world phẳng nên kiểm tra worldgen và spawn tự nhiên nằm ở ca client.
