# Quặng và nguồn tài nguyên

Khi tạo địa hình mới, pack gỡ quặng **sắt, đồng, vàng, kim cương, lục bảo, đá đỏ và lapis** của Overworld, gồm cả các bản đá sâu. Than vẫn có thể đào để lấy nhiên liệu. Quặng vàng Nether và Ancient Debris nằm ngoài danh sách gỡ của cơ chế này. [Cấu hình sinh quặng](../../minecraft/kubejs/startup_scripts/minecraft/mechanics/worldgen_remove_ores.js)

| Bạn thiếu gì? | Nguồn nên nghĩ tới |
| --- | --- |
| Đồng | Zombie, Skeleton và các biến thể được thêm vào danh sách loot của pack. |
| Sắt, vàng và đồ nâng trang bị | Rương công trình. Loại và lượng phần thưởng thay đổi theo bậc. |
| Đá đỏ, lapis và tài nguyên hiếm | Rương và phần thưởng khám phá ở các bậc phù hợp. |
| Sách phù phép | Rương công trình và tiến trình Tool Leveling. Bấm vào Bàn Phù Phép sẽ hiện thông báo bàn đã mất tác dụng. |

Pack cũng chỉnh một số nguồn farm quen thuộc. Ví dụ, loot của Zombified Piglin bị gỡ các món vàng thông dụng của nó. Điều này khiến rương và phần thưởng chuyến đi trở thành nguồn đáng để lên kế hoạch. [Loot quái](../../minecraft/kubejs/server_scripts/minecraft/loot_tables/loot_modify_mobs.js) · [Phần thưởng công trình](../../minecraft/kubejs/server_scripts/common/loot_budget_tracker.js) · [Bàn Phù Phép](../../minecraft/kubejs/server_scripts/minecraft/mechanics/player_systems/mech_disable_enchants.js)
