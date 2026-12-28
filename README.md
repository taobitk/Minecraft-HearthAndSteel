# Minecraft-HearthAndSteel

Modpack **Minecraft 1.20.1 — Forge 47.4.10** theo phong cách hành động RPG / Soulslike (**Epic Fight** + **KubeJS**), kết hợp chiến đấu parry theo nhịp, săn boss phân bậc **T1–T5**, hệ thống đồng đội **EasyNPC**, cùng trồng trọt, nấu ăn và câu cá.

---

## Cấu trúc được theo dõi trong Git

- `minecraft/mods/` — Toàn bộ JAR mod của pack (kể cả `.index/`).
- `minecraft/config/` — Cấu hình các mod, FTB Quests, `combat_ai_mod`, và **skin NPC** tại `minecraft/config/easy_npc/skin/`.
- `minecraft/kubejs/` — Toàn bộ script server/client/startup, data và assets ghi đè.
- `minecraft/easy_npc/` — Dữ liệu NPC (đã loại trừ `backup/` và `cache/` phát sinh khi chơi).
- `minecraft/CustomSkinLoader/` — Chỉ lưu `CustomSkinLoader.json` và `LocalSkin/` (đã loại trừ `caches/`, `Core/`, `CustomSkinAPIPlus-ClientID`, `*.log`).
- `readme/` — Bộ tài liệu thiết kế & kỹ thuật chi tiết của dự án.

> Các thư mục nặng/runtime như `saves/`, `logs/`, `crash-reports/`, `journeymap/`, `e2e_test/`, `base/` đều đã được chặn trong `.gitignore`.

---

## Nơi thêm skin tùy chỉnh

- **Skin cho NPC (`EasyNPC`)**: thả file `.png` vào  
  `minecraft/config/easy_npc/skin/humanoid/` (hoặc `humanoid_slim/` và các chủng khác tương ứng). Thư mục này đã được Git track sẵn trong `minecraft/config/`.
- **Skin cục bộ (`CustomSkinLoader`)**: thả file `.png` vào  
  `minecraft/CustomSkinLoader/LocalSkin/skins/`.

---

## Tài liệu chi tiết

Xem mục lục đầy đủ tại [`readme/README.md`](readme/README.md).

Bộ kiểm thử chung và cách chạy từng tầng nằm ở [`e2e_test/README.md`](e2e_test/README.md).
