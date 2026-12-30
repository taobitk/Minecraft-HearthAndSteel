# Tài liệu dự án: `newGame` (Minecraft 1.20.1 — Forge 47.4.10)

> Tài liệu lịch sử để đối chiếu. Xem [wiki gameplay](../../README.md) để đọc luật chơi và lộ trình đã rà lại.

> Thư mục tài liệu tổng hợp cho modpack RPG hành động / Soulslike (hệ sinh thái **Epic Fight** + **KubeJS**).
> Các file `.md` sẽ được đào sâu trực tiếp từ code/config/script thực tế trong `minecraft/` và bổ sung dần.

---

## Bắt đầu tại đây
- [x] `00. Giới thiệu và Hướng dẫn cơ bản.md` — Gameplay chủ đạo, nhập môn 5 phút & khác biệt so với Vanilla

## Cấu trúc thư mục

### `01. Thế giới/` — Thế giới & Khám phá
- `Map/` — Công trình 5 bậc, loot table, worldgen & tài nguyên
  - [x] `01. Tổng quan thế giới và tài nguyên.md`
  - [x] `02. Công trình và loot 5 bậc.md`
  - [x] `03. Công trình Boss Epic Mobs.md`
- `Quái vật/` — Quái vật các mod, Boss & Miniboss, cân bằng chỉ số & AI
  - `Boss/`
    - [x] `01. Siêu Boss và Miniboss.md`
  - `Quái vật/`
    - [x] `01. Quái thường và vật phẩm đặc biệt.md`
- `Trang bị/` — Trang bị rơi từ thế giới, rương & vật phẩm đặc biệt
  - [x] `01. Giáp, vũ khí và cân bằng độ khó.md`
  - [x] `02. Danh sách trang bị theo bậc và nguồn.md`

### `02. Hệ thống sức mạnh/` — Hệ thống sức mạnh
- [x] `01. Hệ thống Scroll, Tái chế SkillBook và Tinh Chất Chỉ Số.md`
- [x] `Danh sách sách kỹ năng T1-T5.md`
- [x] `02. Hệ thống Vũ khí và Phân bậc T1-T5.md` — Mục đích ("đạo") T1–T5, nhóm Siêu Đỉnh, buff độc quyền & 21 công thức bổ sung
- [x] `03. Hệ thống Fantasy Armor và Ấn Cường Hóa.md` — Stonecutter `+0`, 5 Ấn Cường Hóa `+1..+5` & Set Bonus chỉ mở ở `+5`
- [x] `01. Giáp, vũ khí và cân bằng độ khó.md` *(gồm cân bằng giáp Vanilla & nâng cấp Anvil ẩn)*
- [ ] `phu_phep_va_tool_leveling.md` — Enchantment (MaxEnchantX), Tool Leveling & độ bền

### `03. Cơ chế và tiến trình/` — Cơ chế & Tiến trình chơi
- [x] `01. Hệ thống Loot ngân sách và Khóa rương.md` *(đã cập nhật cuộn `2–3`, nâng toàn bộ `dungeons_arise` lên T3–5 & InControl spawn theo ngày)*
- [x] `02. Cơ chế hạn chế, Kinh tế và KubeJS.md`
- [x] `03. Lộ trình tiến trình chơi dự kiến.md` — Lộ trình T1 → T5 → Siêu Đỉnh *(bỏ qua câu cá)*
- [x] `04. Hệ thống Origins và Khởi đầu game.md` — 5 nhánh Origin `hearth_steel`, đồng bộ tag, bảo toàn dữ liệu khi chết & FTB Teams
- [ ] `nhiem_vu_va_gamestages.md` — FTB Quests, GameStages & lộ trình tiến triển

### `04. Lưu ý và kỹ thuật/` — Lưu ý & Kỹ thuật
- [x] `01. Kiểm thử E2E và các bản sửa đã áp dụng.md`
- [x] `02. Danh sách mod đang dùng.md`
- [x] `03. Quy trình E2E Server và Client.md`
- [x] `04. Cơ chế Skill và SkillBook Epic Fight.md`
- [x] `05. Quy trình tự động mở Client và quay Video GPU 60FPS.md`

---

## Trạng thái
- Đã hoàn tất toàn bộ tài liệu **`01. Thế giới/`** (`Map/`, `Quái vật/`, `Trang bị/`).
- Đã bổ sung **`02. Hệ thống sức mạnh/`** (`Scroll`, `Tái chế SkillBook`, `Tinh Chất Chỉ Số`, `Danh sách sách kỹ năng T1-T5` — thực tế `93` trong `SKILL_POOLS` / `102` trong `codex_skills.json`, **`Hệ thống Vũ khí và Phân bậc T1-T5`**, **`Fantasy Armor và Ấn Cường Hóa`**).
- Đã bổ sung **`03. Cơ chế và tiến trình/`** (`Hệ thống Loot ngân sách √`, `chest_guard_mod`, `Cơ chế hạn chế / Kinh tế KubeJS`, mod Java custom).
- Đã hoàn tất **`04. Lưu ý và kỹ thuật/`** (E2E & bản sửa, Danh sách mod, Quy trình E2E, Cơ chế Skill & SkillBook Epic Fight).
- Đã nâng cấp **`epic-fight-20.15.5`**, **`indestructible-20.13.0`**, **`DevilMineCraft-1.0.5`**, **`refm-0.3.11`** (xoá 10 JAR thừa); triển khai **`kubejs:mythic_scroll`**, phân tầng loot boss (**25%** vũ khí + Warden rơi **`efn:deepdark_heart`**), độ bền toàn bộ **406 vũ khí = `99999`**, buff độc quyền nhóm Siêu Đỉnh và **`attack_stamina`** hồi **`1.25`** stamina cho **mọi đòn đỡ** + miễn stamina cho toàn bộ vũ khí T5/Siêu Cấp.
- **Cập nhật đợt 27–28/12/2026**:
  - **5 Origin `hearth_steel`** (`quan_doan`, `tinh_nhue` max `3` slot, `doc_co`, `khien_anh` ×2 hồi giáp ảo, `tho_san` điểm quái/6 chỉ số) + **`origin_tag_sync.js`** + **`persist_player_data_on_clone.js`** (giữ `statEssence`, `hunter_origin_data`, `boss_first_kills` khi chết).
  - **`combat_ai_mod`**: khóa chỉ-đọc ô đồ S1/S2, loại trừ `guardvillagers`/`easy_npc`, xóa loot Guard, và **chặn target/dame giữa đồng đội chung FTB Team**.
  - **Thế giới & FTB Quests**: trả `structureessentials.json` về `1.0 / 64`, sửa `structures.snbt` đủ **`84` quest** (`78/78` công trình khám phá + `6` Vanilla còn hoạt động, xóa 3 ID Vanilla đã bị YUNG's tắt), escape `& ` ở 3 tiêu đề chương, đổi `epicfight-client.toml` `key_conflict_resolve_scope = "NONE"`.
  - **Scroll, Codex & Kỹ năng**: tạo **`kubejs:sealed_skill_book`** (ẩn preview tái chế sách), sửa sync **`GameStageHelper`** cho Survival/LAN, xóa stage ma `stage_craft_efn_t4_weapons` (**`60/60`** stage khớp), bổ sung **`recipe_codex`** lên **`332` mục** (đủ 14 dòng SimplySwords gồm `warglaive`!).
  - **Fantasy Armor & Quái**: **`Stonecutter`** (`iron_* → +0`) + **5 Ấn Cường Hóa `+1..+5`** + Set Bonus chỉ mở ở `+5` + tooltip; tăng tốc **`12` quái `tkvm_undead`** (`advanced_mobpatch`); nâng **`common_scroll` = `2–3`**, đẩy toàn bộ `dungeons_arise` lên **Bậc 3–5**, và hệ thống **InControl spawn theo ngày** (`maxhostile = 100`, ngày = `1/5` đêm, tinh anh từ Ngày 10).
