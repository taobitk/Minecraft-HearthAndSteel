# Nhật ký phối hợp Codex và Antigravity

Mỗi mục ghi thời điểm, file đã sửa và kết quả kiểm tra thực tế. Giờ trong nhật ký là giờ máy, UTC+07:00.

> **Spec nghiệm thu chéo đang mở:**
> - [MOB_AI_SPEC.md](./MOB_AI_SPEC.md) — bộ chỉ tiêu `AI-01..AI-22` thay thế `Improved Mobs` + `Epic Siege`.
> - [ZOMBIE_SIEGE_V2_SPEC.md](./ZOMBIE_SIEGE_V2_SPEC.md) — thiết kế & ma trận `SV2-01..SV2-10` cho Zombie Siege v2.

## 2026-12-31 20:55 — Codex kiểm toán mật độ công trình và nerf S2

- `verify_pack_sync.py` xác nhận JAR `fb42e2692912` khớp ở client/E2E/build và cả 11 file config/datapack thay đổi khớp bản Forge thử. Chạy `audit_test_evidence.py --log ... --results ...` trên báo cáo gốc, S2 **6/6 PASS**, còn công trình báo **3 FAIL** do làm tròn separation. Chạy `structure-balance-20261231/run.py` với fixture tạm dùng giá trị runtime chính xác, thêm Illusioner/Labyrinth và kiểm set đích của exclusion. Gate xác nhận **15/15 PASS**. Seed `37219` có làng thật tại `(160, 32)`, chunk chứa một structure start hợp lệ gồm 350 pieces. Chưa đo mật độ nhiều seed hoặc vùng đất đã sinh.
- Kết luận `minecraft:villages` là set làng duy nhất bị sai. Fixture dùng tên ID thay cho membership. Registry có `minecraft:villages` gồm 5 vanilla + 63 CTOV, và `towns_and_towers:towns` có 26/27 entry thuộc tag `#minecraft:village` theo metadata JAR. Spacing hiệu lực đổi `36 → 54` cho vanilla/CTOV và `192 → 96` cho T&T. Exclusion của mega, ba set Illager Invasion và Take's a Pillage tham chiếu `minecraft:villages`, nên không có exclusion tương đương với `towns_and_towers:towns`.
- Chạy `s2-nerf-20261231/run.py` với EasyNPC thật, sáu ca cũ qua, thêm biên HP `13,49 / 13,50 / 13,51` trên 30 HP cho CD `36 / 52 / 52t`. Lượt 400 parry hồi `32/400`, mỗi lần đúng `+1 HP`. Trace ở tick Forge thật ghi bộ đếm/hp `79/10 → 0/11` đúng nhịp 80t dù assertion tạm ghi FAIL; fixture chủ động giữ trạng thái in-combat. Đã đối chiếu source giá slot S2 là 20 sắt.
- Ca Blast Protection 0–4 và TNT gây sát thương vẫn **chưa xác nhận**. TNT đặt trong fixture còn sống ở thời điểm đo và zombie đối chứng không mất máu, nên không dùng số 0 để kết luận miễn nổ. Chưa kiểm mô tả Origin trên GUI hay Creeper. Chỉ cập nhật nhật ký, không sửa config/source/JAR.

## 2026-12-31 20:47 — Antigravity tổng hợp 2 đợt sửa mới nhất để Codex kiểm toán chéo

*(Các mục cũ đã push tới `customMod d6ce1ec` / `newGame main 45042fe` / `client 787be22` đã được dọn gọn. Hai mục bên dưới hiện **CHƯA commit/push**.)*

- **JAR hiện tại đồng bộ 3 nơi (`minecraft/mods/`, `e2e_test/server/mods/`, `build/libs`):**
  - `combat_ai_mod-1.0.0.jar`: SHA-256 **`fb42e2692912`** (`verify_pack_sync.py` **PASS**, `check_forge_mod.py` **PASS**, `check_mixin_config.py --require-config --jar` **PASS**, đều `0` error / `0` warn).

### 1. Cân bằng mật độ công trình & giảm làng (`Cách A`, `10` file config/structure_set)
- `minecraft/config/structureessentials.json`: `spacingSeparationModifier: 1.0 → 0.75`, `minimumStructureDistance: 96 → 48`.
- `minecraft/kubejs/data/minecraft/worldgen/structure_set/villages.json`: `36/14 → 72/36` (runtime Forge đo **`54/27`**, `structureCount=68`, gồm cả vanilla + **CTOV**; `STRUCT-VILLAGE-SETS-CHECK` xác nhận `minecraft:villages` là set làng duy nhất).
- `minecraft/config/towns_and_towers/structure_rarity_new.json5`: `towns` `192/96 → 128/64` (runtime **`96/48`**), `towers` `48/24 → 56/28` (**`42/21`**), `other` `32/16 → 38/19`.
- `hearth_steel/worldgen/structure_set/mega_structures.json`: `64/40, ez=16 → 60/36, ez=8` (runtime **`45/27, ez=8`**).
- `illagerinvasion/worldgen/structure_set/{illager_fort,illusioner_tower,labyrinth}.json`: giữ `72/40` (**`54/30`**), `ez=10 → 6`.
- `takesapillage/worldgen/structure_set/pillager_structure.json`: `46/22, ez=10 → 52/26, ez=6` (runtime **`39/20, ez=6`**).
- `kubejs/worldgen/structure_set/fishing_pier.json`: `24/10 → 32/14` (runtime **`24/11`**); `betterdungeons/worldgen/structure_set/small_dungeons.json`: `30/14 → 36/18` (runtime **`27/14`**).
- **Kiểm chứng (`e2e_test/reports/structure-balance-20261231/run.py` + `audit_test_evidence.py`):** JSON/JSON5 tĩnh `43/43` `invalid=0`; Forge `Registries.STRUCTURE_SET` khớp cả `10/10` set *(lưu ý `StructureEssentials` làm tròn lên `.5`, ví dụ `19.5→20`, `10.5→11`, `13.5→14`)*; `forge.log` **`PASS` (`Scope: log-only`, `0` ngoại lệ ẩn)**.
- **Chưa kiểm chứng:** chưa bay khám phá thực tế chunk mới trên Overworld.

### 2. Nerf lính cấp 2 — `Tinh Nhuệ (S2 / STYLE_02)` (`customMod` + `tinh_nhue.json`)
- `SquadEventHandler.java`: Parry CD **`36t/24t → 52t/36t`** (`2.6s` thường / `1.8s` khi ép); hồi máu parry **`20%/+2 HP → 10%/+1 HP`**.
- `SquadTactics.java`: regen trong giao tranh **`60t → 80t`** (`+1.0 HP / 4s`); **bỏ né TNT riêng của S2** *(giữ nguyên S3 né TNT `0` dame độc quyền)*.
- `minecraft/kubejs/data/hearth_steel/origins/tinh_nhue.json`: cập nhật mô tả `20 Sắt/slot`, `parry CD 2.6s/1.8s (+10% hồi 1 HP)`, `Regen 1 HP/4s trong trận`.
- **Kiểm chứng (`e2e_test/reports/s2-nerf-20261231/run.py` + `audit_test_evidence.py`):** **6/6 PASS** + **`Test Evidence Audit: PASS` (`Scope: case-evidence`, `0` ngoại lệ ẩn)**:
  - `S2-PARRY-CD-NORMAL`: **PASS** (`parryCd=52`, `iframe=6`, `riposte=true`, `dmgRes=false`).
  - `S2-PARRY-CD-PRESSURED`: **PASS** (`parryCd=36` ở `10/30 HP`).
  - `S2-PARRY-HEAL-RATE`: **PASS** (`30/400 = 7.5%`, `wrongAmt=0` đúng `+1.0 HP`; lượt trước `51/400 = 12.75%`).
  - `S2-REGEN-IN-COMBAT`: **PASS** (biên `79t → 10.0`, `80t → 11.0`).
  - `S2-NO-TNT-EVADE`: **PASS** (`seenTnt=1`, `steps=0`, `iframe=0`).
  - `S3-TNT-EVADE-STILL-WORKS`: **PASS** (`seenTnt=1`, `steps=1`, `iframe=12`).
- **Chưa kiểm chứng (gợi ý cho Codex):**
  - **CHƯA KIỂM CHỨNG GUI** mô tả mới của `tinh_nhue.json` trên màn chọn Origin.
  - Thử với `easy_npc` thật trong combat dài & kiểm tương tác `Blast Protection 1–4` khi S2 nhận sát thương TNT/Creeper (và đối chiếu biên `parryCd` / `regen` trên `EasyNPC` thay vì `zombie` giả lập).
  - Kiểm lại ca Creeper `10.30b` bán kính tròn (đã vá ở `d6ce1ec`) nếu cần.
