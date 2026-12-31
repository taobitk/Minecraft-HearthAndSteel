# Hearth & Steel Modpack Conventions

## 1. Git Branch & Scope Rules
- **NEVER merge `client` into `main`**. The `client` branch is a one-way `git subtree split --prefix=minecraft` snapshot for players.
- Keep `.agents/`, `GEMINI.md`, `codex-antigravity/`, and `e2e_test/` strictly outside `minecraft/` so they never leak into the `client` branch.
- Deploy rebuilt custom mod JARs from `D:\project\minecraftCustomMod\<mod>\build\libs\` into `minecraft/mods/` only after clean Gradle build.

## 2. Custom Mod Separation
- Keep `combat_ai_mod` focused strictly on **Squad AI, Origins S1/S2/S3, and unified hostile `mobai`**.
- Place unrelated pack-specific utility/UI mixins (e.g., Stonecutter NBT block, suppressing Experimental Settings popup) in **`hearth_tweaks_mod`**.
- Hard-blacklist `easy_npc:*`, `squad_ally`, passive/utility mobs, and VFX entities in all hostile AI goals and mixins.
- Never decompile or copy-paste code from third-party mods; never use global `EntityAITasksProxy` / `ProxyNavigator` replacements.

## 3. KubeJS 2001 (Rhino 1.20.1) Rules
- **`ForgeEvents.onEvent(...)` ONLY exists in `startup_scripts/`** (not `server_scripts/`).
- Use `lv.getTime()` (fallback `lv.m_46467_()`) instead of `lv.getGameTime()`.
- Use `lv.dayTime()` (fallback `lv.m_46468_()`) instead of `lv.getDayTime()`.
- Use `player.yaw` instead of `player.getYRot()` and `stack.nbt` instead of `stack.hasTag()`.
- Use `event.level.minecraftLevel.dimension()` for `ResourceKey<Level>` arguments (e.g., `setRespawnPosition`).
- Avoid ambiguous `BlockState.is(TagKey)` calls in Rhino; check block ID strings or KubeJS helpers instead.
- Inside `try { ... }` blocks, declare helpers with `var fn = function() {}` (avoid block-scoped `function fn()`).
- Always validate edited scripts with `node --check`.
- Always check `CompoundTag` numeric types (`ByteTag` via `putBoolean`, not JS `1` which becomes `IntTag`).

## 4. Behavior-Driven Testing (Codex 3-Layer E2E Pattern)
- Never stop at "compiled cleanly / 0 log errors". Test actual end-user behavior and math invariants.
- For multi-scene or player-required tests (spawner proximity, bed clicks, arrow trajectories, chunk unload, TNT knockback), prefer the **3-layer isolated Prism/Forge pattern**:
  1. **Runner** (`run_client.py` / `run_headless.py`): copies active `minecraft/` into an isolated trial instance using `mklink /J` junctions for `assets`, `cache`, `java`, `libraries`, and `meta`. Never mutate the user's live `newGame` instance during tests.
  2. **Fixture** (`*_recheck.js`): runs multiple sequential scenes in a single boot and writes structured JSONL traces.
  3. **Verifier** (`verify_*.py`): evaluates `PASS`/`FAIL` assertions offline from trace JSON so threshold tweaks never require rebooting Minecraft.
- Always flag unverified live-GUI flows honestly (never report them as passed).
- Clean up temporary trial instances and Forge scratch dirs once finished.
