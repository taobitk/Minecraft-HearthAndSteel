# Danh sách sách kỹ năng hiện đang rơi (`SKILL_POOL_T1..T5`)

> Toàn bộ dữ liệu được cào trực tiếp từ **JAR mod**, **`kubejs/data/<mod>/skill_parameters/*.json`** (ưu tiên override của KubeJS), và **`SkillManager.getSkills()`** trên server Forge thật.
> - **Cột `Ghi chú`** được chừa trống để bạn tự ghi (`giữ`, `xóa`, `chặn đọc`, `đổi T3→T4`, `nerf...`).
> - Danh sách **10 cuốn `learnable == true` đang NGOÀI loot**: `cdmoveset:ex_yamato_step`, `efn:murasama_dodge`, `efn:yamato_step`, `epicfightx:roll`, `epicfightx:step`, `efn:murasama_parry`, `epicfight:revelation`, `epicfight:demolition_leap`, `epicfight:stamina_pillager`, `efn:indestructible`.

---

## Bậc 1 (12 cuốn)

| STT | ID Skill | Loại | Tên | Mô tả (dịch tiếng Việt) | Thông số thực tế (`skill_parameters`) | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 1 | `epicfight:roll` | `DODGE` | Lăn (Roll) | Lăn theo hướng di chuyển, né mọi đòn tấn công có thể né. | `consumption: 2.0` *(kubejs)* | |
| 2 | `epicfight:step` | `DODGE` | Bước né (Step) | Trượt nhanh một khoảng ngắn theo hướng di chuyển, né đòn. | `consumption: 1.0` *(kubejs)* | |
| 3 | `epicfight:guard` | `GUARD` | Đỡ (Guard) | Giữ chuột phải để đỡ đòn phía trước; đỡ càng lâu càng tốn thể lực. | `penalizer: 0.6` *(kubejs)* | |
| 4 | `efn:efn_step` | `DODGE` | Soul-like Step | Bước né ngắn mượt kiểu Soulslike. | `consumption: 1.0` *(kubejs)* | |
| 5 | `cdmoveset:bstep` | `DODGE` | Better Step | Bước né cải tiến. | `consumption: 1.0` *(kubejs)* | |
| 6 | `cdmoveset:yamato_step` | `DODGE` | Phantom | Dịch chuyển tức thời theo hướng chỉ định, né mọi đòn có thể né. | `consumption: 4.0` *(kubejs)* | |
| 7 | `cdmoveset:wolf_dodge` | `DODGE` | Bước Nhảy Sói Thần | Né bằng nhiều động tác khác nhau; né thành công kích hoạt hiệu ứng đặc biệt & hồi nội năng vũ khí. | `consumption: 2.0` *(kubejs)* | |
| 8 | `wom:dodge_master` | `DODGE` | Bậc Thầy Né Tránh | Tự động né ngắn nếu nhận sát thương trong 0.30s sau khi bấm; né liên tiếp mọi đòn tiếp theo trong 0.50s (tốn gấp đôi thể lực khi kích hoạt lặp). | `consumption: 1.0` *(kubejs)* | |
| 9 | `wom:precise_roll` | `DODGE` | Lăn Chuẩn Xác | Lăn nhanh hơn, xa hơn và tốn ít thể lực hơn bình thường. | `consumption: 1.5` *(kubejs)* | |
| 10 | `wom:punishment_kick` | `DODGE` | Cú Đá Trừng Phạt | Đá mạnh về phía trước gây choáng lớn; có thể làm *blackout* nếu đá trúng lúc địch đang ra đòn. | `consumption: 2.0` *(kubejs)* | |
| 11 | `wom:bull_charge` | `DODGE` | Sức Mạnh Ravager | Lao thẳng hất văng mọi mục tiêu chắn đường; miễn choáng và giảm 40% sát thương nhận vào khi lao. | `consumption: 2.0` *(kubejs)* | |
| 12 | `wom:time_travel` | `DODGE` | Du Hành Thời Gian | Lưu vị trí và máu hiện tại; sau 5s dịch chuyển về chỗ cũ và hồi **50%** tổng sát thương đã mất trong thời gian đó (bấm lại để về sớm, giữ Shift để hủy). | `consumption: 0.0` *(kubejs)* | |

---

## Bậc 2 (9 cuốn)

| STT | ID Skill | Loại | Tên | Mô tả (dịch tiếng Việt) | Thông số thực tế (`skill_parameters`) | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 13 | `epicfight:impact_guard` | `GUARD` | Đỡ Chấn Động | Giảm tiêu hao thể lực & phạt khi đỡ; đỡ được nổ, lửa, phép thuật và đạn bay (chỉ nhận phần % nhỏ sát thương). | `penalizer: 0.6`, `superior_penalizer: 0.2`, `damage_reducer: 0.2` *(kubejs)* | |
| 14 | `epicfight:parrying` | `GUARD` | Gạt Đòn (Parry) | Căn thời điểm đỡ chuẩn để không tốn thể lực; đỡ được cả đòn tầm xa. | `penalizer: 0.6`, `parry_window: 12` *(kubejs)* | |
| 15 | `epicfight:adaptive_skin` | `PASSIVE` | Da Thích Nghi | Tăng kháng loại sát thương vừa nhận (cộng dồn tối đa 3 tầng). | `damage_resistance: 0.15`, `max_resistance_stack: 3`, `+6.0 Max HP` *(kubejs)* | |
| 16 | `epicfight:death_harvest` | `PASSIVE` | Gặt Hái Tử Thần | Hồi nội năng vũ khí khi hạ gục địch bằng kỹ năng innate của vũ khí. | `+15% Attack Damage` *(kubejs)* | |
| 17 | `wom:buster_parade` | `GUARD` | Phá Giáp Chấn Động | Vận lực vũ khí 1–2s rồi tung đòn cực mạnh xuyên thủ, gây *blackout* nếu địch đang đỡ hoặc tấn công. | *(kubejs: mặc định rỗng)* | |
| 18 | `wom:perfect_bulwark` | `GUARD` | Pháo Đài Hoàn Hảo | Giữ tư thế đỡ chặn mọi hướng với chi phí thể lực tăng dần thấp; thả ra sau khi bị đánh 5 lần sẽ phóng sóng chấn động đẩy địch ra xa. | `penalizer: 0.2` *(kubejs)* | |
| 19 | `wom:arrow_tenacity` | `PASSIVE` | Bền Bỉ Trước Tên | Chống bị khựng/choáng khi trúng mũi tên. Có hiệu lực vĩnh viễn (cộng dồn với 1 passive khác, nhưng mất nếu chết). | *(kubejs: mặc định rỗng)* | |
| 20 | `wom:back_and_forth` | `IDENTITY` | Tiến Lên & Rút Lui | Đánh mục tiêu 1 cái rồi lùi ra xa hơn **20 block**; đòn dash tiếp theo gây choáng nặng (*blackout* 5s). | *(kubejs: mặc định rỗng)* | |
| 21 | `wom:shooting_style` | `IDENTITY` | Thế Đá Liên Hoàn | Khi tay không, giữ Shift + đánh sẽ tung combo 3 đòn đá khác nhau. | *(kubejs: mặc định rỗng)* | |

---

## Bậc 3 (27 cuốn)

| STT | ID Skill | Loại | Tên | Mô tả (dịch tiếng Việt) | Thông số thực tế (`skill_parameters`) | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 22 | `wom:adrenaline` | `PASSIVE` | Adrenaline | Khi máu dưới **50%**, tăng **+60% sát thương** và giảm **40% sát thương nhận vào**. | `skill_rework_mod`: `lifeThreshhold = 0.5f` | Đã nâng T2→T3 & sửa ngưỡng `< 50% HP` |
| 23 | `epicfight:catharsis` | `PASSIVE` | Giải Tỏa (Catharsis) | **Né đòn hoặc Perfect Parry** thành công sẽ sạc thêm nội năng cho vũ khí. | `regen_bonus: 0.5`, `+0.15 Stamina Regen`, `+10% Attack Damage` *(kubejs)* + `skill_rework_mod` | Đã sửa & verify live (`0.00 → 12.00`) |
| 24 | `wom:pain_anticipation` | `PASSIVE` | Dự Cảm Đau Đớn | Không **chịu sát thương thật** trong 2s (hành động & Perfect Parry không reset) → kích hoạt *Anticipation*: miễn choáng & giảm **40%** sát thương nhận vào trong 2s. | `skill_rework_mod`: chỉ reset ở `TAKE_DAMAGE_EVENT_HURT` khi `dmg > 0` | Đã sửa & verify live (`50→50→50→40`) |
| 25 | `wom:avatar_of_might` | `IDENTITY` | Hóa Thân Sức Mạnh | Tự động tích mỗi **5 giây (100 ticks)**, không cần giữ Shift; đòn đánh tiếp theo phóng sóng xung kích hất văng địch. | `skill_rework_mod`: `COOLDOWN` 100 ticks | Đã sửa & verify live (`zVel +1.10/+0.35`, CD `100`) |
| 27 | `epicfight:berserker` | `PASSIVE` | Chiến Binh Cuồng Nộ | Mỗi 1% máu đã mất tăng thêm sát thương và tốc độ đánh (giới hạn tốc đánh +5.0). | `speed_bonus: 0.5`, `damage_bonus: 0.3`, `+6.0 staminar` *(kubejs)* | |
| 28 | `epicfight:bonebreaker` | `PASSIVE` | Bẻ Gãy Xương | Đánh liên tiếp cùng 1 mục tiêu sẽ cộng dồn sát thương (đổi mục tiêu thì reset tầng). | `damage_bonus: 0.1`, `max_stacks: 8`, `+15% Attack Speed` *(kubejs)* | |
| 29 | `epicfight:emergency_escape` | `PASSIVE` | Thoát Hiểm Khẩn Cấp | Cho phép né khi đang bị trúng đòn hoặc cạn thể lực; cho phép hủy động tác đánh để né. | `consumption: 5.0`, `+0.3 Stamina Regen` *(kubejs)* | |
| 30 | `epicfight:endurance` | `PASSIVE` | Sức Bền (Endurance) | Khi bị đánh lúc đang chuẩn bị ra đòn, tiêu thể lực để nhận kháng choáng tạm thời. | `consumption: 12.0`, `max_duration: 160`, `stamina_ratio: 0.3`, `+2 HP`, `+4 staminar` *(kubejs)* | |
| 31 | `epicfightx:combat_mastery_i` | `PASSIVE` | Tinh Thông Chiến Đấu I | *(Mod `epicfightx` không kèm mô tả tooltip.)* | *(không có JSON riêng)* | |
| 32 | `epicfightx:combat_mastery_ii` | `PASSIVE` | Tinh Thông Chiến Đấu II | *(Mod `epicfightx` không kèm mô tả tooltip.)* | *(không có JSON riêng)* | |
| 33 | `efn:efn_dodge` | `DODGE` | Soul-like Dodge | Lăn né đường dài mượt kiểu Soulslike. | `consumption: 2.0` *(kubejs)* | |
| 34 | `efn:efn_parry` | `GUARD` | Parry Nâng Cao (EFN) | Cơ chế gạt đòn nâng cao, có ngưỡng chặn đòn nặng theo từng loại boss. | `penalizer: 0.45`, `parry_window: 10`, `high_impact_threshold: 12.0` *(kubejs)* | |
| 35 | `efn:parry_master` | `PASSIVE` | Bậc Thầy Parry | Tăng nội năng sau mỗi lần parry; tăng dần tỉ lệ bỏ qua giáp địch; mở phản công ICHIMONJI cho tachi/uchigatana. | `consumption: 5.0`, `charge_bonus: 0.05`, `puncture: 10%→40% (+2%/lần)` *(kubejs)* | |
| 36 | `efn:precise_parry` | `PASSIVE` | Parry Chính Xác | Parry đúng khoảnh khắc hoàn hảo nhận buff lớn & cường hóa đòn đánh kế tiếp trong 0.7s. | *(không có JSON riêng)* | |
| 37 | `efn:zansetsu` | `EFN_ZANSETSU` | Blade Mode (Zansetsu) | **Chỉ dùng được với HF-Murasama**: kích hoạt chế độ chém 8 hướng bằng chuột, đủ đòn bấm chuột phải kết liễu (*Zandatsu*). | `consumption_ratio: 0.5`, `duration_per_stack: 20` *(kubejs)* | |
| 38 | `efn:judgementcutend` | `JUDGMENTCUT_END` | Judgement Cut End | Chiêu diện rộng chém tất cả xung quanh. | `cooldown: 1200 ticks (60s)`, `needenchantment: false` *(kubejs)* | |
| 39 | `efn:mortal_blade` | `EFN_SEKIRO` | Mortal Blade - HaiRui | Rút kiếm tà khí đỏ-đen chém tầm xa (tốn thể lực & tầng cộng dồn). | `cooldown: 600 (400 cường hóa)`, `stack_cost: 3`, `stamina_cost: 3.0` *(kubejs)* | |
| 40 | `cdmoveset:bloodwolf` | `PASSIVE` | Huyết Lang | Né đòn và hạ địch tích điểm bảo hộ của Sói Thần; đạt cấp 10 được cường hóa đòn & có tỉ lệ ngắt đòn địch. | *(không có JSON riêng)* | |
| 41 | `cdmoveset:fatalfalsh` | `IDENTITY` | Fatal Flash | Khóa mục tiêu ít máu để kết liễu không thể bị ngắt (chỉ cho uchigatana, katana, tachi, longsword). | *(không có JSON riêng)* | |
| 42 | `wom:counter_attack` | `GUARD` | Phản Đòn (Counter) | Đỡ hoàn hảo (Perfect Guard) tự tung đòn phản công theo loại vũ khí đang cầm. | `penalizer: 1.0` *(kubejs)* | |
| 43 | `wom:shulker_cloak` | `GUARD` | Áo Choàng Shulker | **Mất khả năng đỡ**. Mỗi 5s tích 1 tầng Shulker (giảm **60%** sát thương nhận vào; bị đánh mất 1 tầng). | *(kubejs: mặc định rỗng)* | |
| 44 | `wom:soul_protection` | `GUARD` | Bảo Hộ Linh Hồn | **Mất khả năng đỡ**. Mỗi giây gọi 1 linh hồn giảm 1% sát thương (linh hồn gốc cho sẵn 20%); bị đánh mất 3 linh hồn. | *(kubejs: mặc định rỗng)* | |
| 45 | `wom:vengeful_parry` | `GUARD` | Parry Báo Thù | Vào thế đỡ 2s chặn mọi đòn **không tốn thể lực**, sau đó dồn toàn bộ sát thương đã đỡ vào đòn đánh tiếp theo (CD 1s). | `consumption: 2.0`, `penalizer: 0.0` *(kubejs)* | |
| 46 | `wom:aqua_maneuvre` | `MOVER` | Bơi Lội Linh Hoạt | Bơi nhanh hơn dưới nước và trên mặt nước; thả nút nhảy để lao dưới nước. | *(kubejs: mặc định rỗng)* | |
| 47 | `wom:natural_sprinter` | `MOVER` | Vận Động Viên Chạy Nhanh | Giữ chạy 1s để bứt tốc; thả ra làm cú *Burst Step*; nhảy xa/cao hơn; Shift khi chạy để trượt qua khe 1 block. | *(kubejs: mặc định rỗng)* | |
| 48 | `wom:spider_techniques` | `MOVER` | Kỹ Thuật Nhện | Cho phép chạy trên tường, trượt chậm xuống và bật nhảy qua lại giữa 2 bức tường. | *(kubejs: mặc định rỗng)* | |
| 49 | `epicfight:technician` | `PASSIVE` | Kỹ Thuật Viên | Hồi thể lực khi né đúng sát khoảnh khắc đòn đánh của địch sắp chạm vào. | `+0.4 Stamina Regen` *(kubejs)* | |

---

## Bậc 4 (16 cuốn)

| STT | ID Skill | Loại | Tên | Mô tả (dịch tiếng Việt) | Thông số thực tế (`skill_parameters`) | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 50 | `epicfight:forbidden_strength` | `PASSIVE` | Sức Mạnh Cấm Kỵ | Khi hết thể lực sẽ **đốt máu thay cho thể lực**. | `+5% Attack Damage`, `+4.0 Max HP` *(kubejs)* | |
| 51 | `epicfight:vengeance` | `PASSIVE` | Báo Thù | Tăng sát thương lên kẻ vừa gây sát thương cho bạn; hạ được kẻ đó nhận buff sát thương giảm dần. | `max_duration: 200`, `damage_bonus: 0.3`, `+3 HP`, `+7.5% Attack Damage` *(kubejs)* | |
| 52 | `epicfight:hypervitality` | `PASSIVE` | Siêu Sinh Lực | Dùng thể lực thay cho nội năng vũ khí khi nội năng chưa đầy. | `max_stacks: 1`, `consumption: 6.0`, `+2 staminar`, `+4 HP` *(kubejs)* | |
| 53 | `efn:stomp` | `EFN_ARTS` | Dậm Trọng Lực | Tốn thể lực dậm đất diện rộng (gây thêm sát thương lên `Vex`). | `cooldown: 400 ticks (20s)`, `stamina_cost: 6` *(kubejs)* | |
| 54 | `efn:execution` | `EFN_ARTS` | Săn Linh Hồn (Soul Hunt) | Lao tới chém; hạ địch hoặc trúng mục tiêu bị vỡ thủ giúp **giảm mạnh cooldown**, tăng 2.5× sát thương/impact và nhận tầng nội năng. | `cooldown: 1200`, `kill_cd: -120`, `parry/dodge_cd: -40`, `exec_dmg/impact: 2.5x` *(kubejs)* | |
| 55 | `wom:all_eyes_on_me` | `IDENTITY` | Mọi Ánh Nhìn Đổ Dồn | Đánh trúng bằng 8 đòn khác nhau kích hoạt hồi máu, thể lực & nội năng trong 4s (hành động sẽ hủy hiệu ứng). | *(kubejs: mặc định rỗng)* | |
| 56 | `wom:all_eyes_on_you` | `IDENTITY` | Luôn Theo Dõi Bạn | Đỡ hoặc né 4 đòn khác nhau kích hoạt hồi chậm thể lực & nội năng trong 8s. | *(kubejs: mặc định rỗng)* | |
| 56 | `wom:lunatic_vivacity` | `IDENTITY` | Cuồng Nhiệt Sôi Động | **Chỉ buff, không phạt** — luân phiên 2 pha khi nhìn vào địch: giảm **50%** tiêu hao thể lực hoặc tăng **+15%** sát thương. | `skill_rework_mod` (`TIMER > 0` giảm 50% stamina, `TIMER == 0` tăng 15% dmg) | Đã nâng T2→T4 & verify live |
| 57 | `wom:voodoo_magic` | `IDENTITY` | Ma Thuật Voodoo | Bỏ phạt tắt hồi thể lực. Khi **mất máu (sát thương thật)**, nhận buff **+20% Attack Damage trong 60 giây (1200 ticks)**. | `attribute_modifiers: []` *(kubejs)* + `skill_rework_mod` | Đã sửa tương xứng T4 & verify live |
| 58 | `wom:latent_retribution` | `PASSIVE` | Báo Ứng Tiềm Ẩn | Chu kỳ nạp cố định **8 giây (160 ticks)**, không reset khi di chuyển/tấn công → đòn kế tiếp nhận miễn choáng & **+40% tấn công** trong 4s. | `skill_rework_mod`: `maxtimer = 160` | Đã sửa & verify live (`160`, không reset ở `80`) |
| 59 | `wom:manipulator` | `PASSIVE` | Kẻ Thao Túng | Đỡ đòn hồi thể lực theo độ chính xác: **Perfect Block = 60% thể lực thiếu**, đỡ thường = 0–30%. | *(kubejs: mặc định rỗng)* | |
| 60 | `epicfight:swordmaster` | `PASSIVE` | Kiếm Sư (Swordmaster) | Tăng thêm tốc độ đánh. | `speed_bonus: 30%`, `+0.2 Stamina Regen`, `+2.0 staminar` *(kubejs)* | |
| 61 | `wom:ender_obscuris` | `DODGE` | Ender Obscuris | Dịch chuyển ra sau lưng mục tiêu vừa đánh (trong bán kính 30 block); miễn sát thương vật lý khi lướt. | `consumption: 2.0` *(kubejs)* | |
| 62 | `wom:ender_step` | `DODGE` | Bước Ender | Dịch chuyển nhanh thoát nguy hiểm; miễn sát thương vật lý khi thực hiện. | `consumption: 2.0` *(kubejs)* | |
| 63 | `wom:shadow_step` | `DODGE` | Bước Bóng Tối | Lướt nhanh như ánh sáng trong bóng tối; miễn sát thương vật lý khi thực hiện. | `consumption: 2.0` *(kubejs)* | |
| 64 | `wom:proximity_exploiter` | `IDENTITY` | Khai Thác Cận Chiến | Mỗi sinh vật trong bán kính **5 block** giúp hồi **3 nội năng vũ khí / 0.5s**. | *(kubejs: mặc định rỗng)* | |

---

## Bậc 5 (13 cuốn)

| STT | ID Skill | Loại | Tên | Mô tả (dịch tiếng Việt) | Thông số thực tế (`skill_parameters`) | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 65 | `wom:critical_knowledge` | `PASSIVE` | Kiến Thức Chí Mạng | Cho tỉ lệ đánh chí mạng; tăng tỉ lệ bằng ***Protection***, tăng sát thương chí mạng bằng ***Thorns***. | `skill_rework_mod` remap `Fire Prot → Protection`, `Blast Prot → Thorns` | Đã nâng T4→T5 & verify live (`200/200`, `3.80x`) |
| 66 | `epicfight:phantom_ascent` | `MOVER` | Đạp Gió (Phantom Ascent) | Cho phép nhảy thêm trên không. | `extra_jumps: 1`, `jump_power: 0.6` *(kubejs)* | |
| 67 | `epicfight:meteor_slam` | `IDENTITY` | Thiên Thạch Đập Đất | Lao từ trên cao đập mạnh xuống đất; càng cao sát thương & tiêu hao thể lực càng lớn. | *(kubejs: mặc định rỗng)* | |
| 68 | `wom:dancing_blade` | `PASSIVE` | Vũ Điệu Lưỡi Kiếm | Đòn đánh trúng thứ 4 liên tiếp tăng **+80% sát thương**. | *(kubejs: mặc định rỗng)* | |
| 69 | `wom:heart_shield` | `PASSIVE` | Khiên Trái Tim | Cấp **20 điểm khiên** tự hồi nếu không hành động (tốc độ hồi tăng theo phù phép *Protection*). | *(kubejs: mặc định rỗng)* | |
| 70 | `wom:inner_growth` | `PASSIVE` | Nội Lực Trưởng Thành | Hồi **2.0 nội năng vũ khí/giây** (+0.1 mỗi cấp *Blast Protection*). | *(kubejs: mặc định rỗng)* | |
| 71 | `wom:lethal_focus` | `PASSIVE` | Tập Trung Chí Tử | Mỗi lần đánh tăng dần sát thương cộng dồn; không hành động 2s sẽ tụt nhanh (***Protection*** tăng bước cộng, ***Thorns*** tăng trần). | `skill_rework_mod` remap `Fire Prot → Protection`, `Blast Prot → Thorns` | Đã đổi enchant & verify live (`1hit=20`, `cap=200`) |
| 72 | `wom:mindset` | `PASSIVE` | Tâm Thế (Mindset) | Khi máu trên **80%**, tăng **+30% sát thương** và giảm **20% sát thương nhận vào**. | *(kubejs: mặc định rỗng)* | |
| 73 | `wom:dopamine` | `PASSIVE` | Dopamine | Chuyển sát thương gây ra từ đòn ***jump/air attack*** thành **thể lực** (×2.0, cooldown 4s). | `dopamine_rework_mod` | Đã đổi từ dash attack → jump attack & verify live 4/4 |
| 74 | `wom:meditation` | `PASSIVE` | Thiền Định | Giữ Shift đứng yên 2s để thiền — 3 tầng buff: **(1)** +40% dmg, **(2)** +30% tốc đánh & Speed I, **(3)** giảm 50% dmg nhận vào & Regen I. | *(kubejs: mặc định rỗng)* | |
| 75 | `epicfight:adrenaline_fiend` | `PASSIVE` | Con Nghiện Adrenaline | Hồi thể lực ngay lập tức khi hạ gục quái. | `+10% Attack Speed`, `+7.5% Attack Damage` *(kubejs)* | Đã verify live: `staminaRegenAwaitTicks 40→0` |
| 76 | `wom:vampirize` | `PASSIVE` | Hút Tinh Hoa (Vampirize) | Hồi máu bằng **20% sát thương gây ra**. | *(kubejs: mặc định rỗng)* | |
| 77 | `parry_true_damage:true_riposte` | `PASSIVE` | Phản Kích Xuyên Giáp (True Riposte) | Parry chuẩn tích `1` điểm (tối đa `5`, mất sau `30s` không giao tranh); đòn đánh kế tiếp xả hết điểm gây sát thương chuẩn (`100%` xuyên giáp): `1→1.0×`, `2→1.5×`, `3→2.0×`, `4→2.25×`, `5→2.5×`. | `parry_true_damage_mod` | Skill custom mới + icon riêng |

---

## Bổ sung từ 4 mod mới (`epicfight_dd`, `epicfight_awaken`, `combat_evolution`)

> Toàn bộ `65` file `skill_parameters/*.json` đã được trích xuất sang `minecraft/kubejs/data/<modid>/skill_parameters/` để dễ đọc & chỉnh sửa.
> Đã **xoá khỏi loot tự nhiên** các skill độc quyền vũ khí (`cdmoveset:yamato_step`, `efn:zansetsu`, `efn:judgementcutend`) — mở khoá tự động qua `mech_godtier_passives.js`.

| Bậc | Skill ID | Ghi chú / Tinh chỉnh |
| :---: | :--- | :--- |
| **T1** | `epicfight_dd:cortisol` | Stress nhẹ khi bị đánh (giáp giảm tốc độ tăng) |
| **T2** | `epicfight_dd:honor_guard` | `penalizer: 0.6` |
| **T2** | `epicfight_dd:reciprocal` | Hút stamina khi combo |
| **T2** | `combat_evolution:shield_counter` | **`consumption: 7 → 2.0`** |
| **T3** | `epicfight_dd:air_dash` | **`consumption: 4.0 → 2.0`** |
| **T3** | `epicfight_dd:heated_steps` | **`consumption: 4.0 → 2.0`** |
| **T3** | `epicfight_dd:divine_punishment` | +10% DMG |
| **T3** | `epicfight_awaken:focused_strike` | Cộng dồn tốc đánh |
| **T3** | `epicfight_awaken:rhythmic_endurance` | +0.25 Stamina Regen luân phiên |
| **T4** | `epicfight_dd:final_strength` | ×1.3 DMG khi đầy bão hòa |
| **T4** | `epicfight_dd:outlasting` | <50% HP giảm 50% stamina +5 max |
| **T4** | `epicfight_dd:rapid_retreat` | <30% HP +70% tốc, -40% dame nhận |
| **T4** | `epicfight_dd:unstoppable` | Tối đa 13 tầng theo giáp |
| **T4** | `epicfight_awaken:revitalize` | Bị choáng hồi stamina + miễn choáng ngắn |
| **T4** | `epicfight_awaken:indestructible` | Mất máu nhận Absorption |
| **T5** | `epicfight_dd:gorged_bulwark` | Trừ thanh đói thay vì máu |
| **T5** | `epicfight_awaken:unyielding_will` | Chặn đòn chết, hồi 40% HP (CD 10 phút) |
| **T5** | `epicfight_awaken:vulnerability_strike` | **`armor_negation: 40 → 20`**, vẫn ở T5 |
| **T5** | `epicfight_awaken:thunder_punishment` | Gọi sét 10 mục tiêu (16 block) |
| *Innate* | `epicfight_dd:annulation` | **`duration_ticks: 300 → 100` (5s)**, **`cooldown_ticks: 2400 → 1200` (60s)** |
