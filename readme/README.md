# Tài liệu dự án: `newGame` (Minecraft 1.20.1 — Forge 47.4.10)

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
- [x] `01. Giáp, vũ khí và cân bằng độ khó.md` *(gồm cân bằng giáp Vanilla & nâng cấp Anvil ẩn)*
- [ ] `phu_phep_va_tool_leveling.md` — Enchantment (MaxEnchantX), Tool Leveling & độ bền

### `03. Cơ chế và tiến trình/` — Cơ chế & Tiến trình chơi
- [x] `01. Hệ thống Loot ngân sách và Khóa rương.md`
- [x] `02. Cơ chế hạn chế, Kinh tế và KubeJS.md`
- [x] `03. Lộ trình tiến trình chơi dự kiến.md` — Lộ trình T1 → T5 → Siêu Đỉnh *(bỏ qua câu cá)*
- [ ] `origins_va_khoi_dau.md` — Hệ thống chủng tộc/Origins & khởi đầu game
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
- Đã bổ sung **`02. Hệ thống sức mạnh/`** (`Scroll`, `Tái chế SkillBook`, `Tinh Chất Chỉ Số`, `Danh sách 77 sách kỹ năng T1-T5`, **`Hệ thống Vũ khí và Phân bậc T1-T5`**).
- Đã bổ sung **`03. Cơ chế và tiến trình/`** (`Hệ thống Loot ngân sách √`, `chest_guard_mod`, `Cơ chế hạn chế / Kinh tế KubeJS`, mod Java custom).
- Đã hoàn tất **`04. Lưu ý và kỹ thuật/`** (E2E & bản sửa, Danh sách mod, Quy trình E2E, Cơ chế Skill & SkillBook Epic Fight).
- Đã nâng cấp **`epic-fight-20.15.5`**, **`indestructible-20.13.0`**, **`DevilMineCraft-1.0.5`**, **`refm-0.3.11`** (xoá 10 JAR thừa); triển khai **`kubejs:mythic_scroll`**, phân tầng loot boss (**25%** vũ khí + Warden rơi **`efn:deepdark_heart`**), cân bằng spawn tự nhiên (`InControl`), độ bền toàn bộ **406 vũ khí = `99999`**, buff độc quyền nhóm Siêu Đỉnh và **`attack_stamina`** hồi **`1.25`** stamina cho **mọi đòn đỡ**.
