---
name: modpack-behavior-audit
description: Rigorous behavior-driven testing and audit workflow for Hearth & Steel (newGame, Forge 1.20.1 / Java 17) mods, KubeJS scripts, configs, and E2E suites. Prevents lazy happy-path-only tests, catches hidden runtime exceptions and off-by-one/duplication bugs, and enforces pre/post verification via bundled Python gate scripts.
---

# Modpack Behavior Audit & Anti-Laziness Testing

Use this skill whenever writing tests, verifying fixes, auditing Antigravity/Codex handoffs, or testing mob AI, loot, progression, spawn gates, Origin kits, Mixins, or save/respawn behavior in **Hearth & Steel** (`newGame`, Minecraft `1.20.1`, Forge `47.4.10`, Java 17).

## 1. Anti-Laziness Mandate (6 Forbidden Shortcuts)
1. **Never equate `exit 0` / compiled cleanly / no crash with PASS.** Example: `jdb -attach` fails on Windows yet exits `0`; `check_all.py` previously returned `0` dependencies with exit `0`.
2. **Never test only the happy path.** Every check must cover positive control, negative control, boundary (`N-1, N, N+1`), and error/exception paths.
3. **Never fake a lifecycle transition.** Do not claim respawn safety without a real death **and** respawn (`PlayerEvent.Clone`); do not test InControl day rules with `/time set` alone when InControl reads its own `daycounter`; do not call `goal.tick()` directly and claim live `GoalSelector` AI works.
4. **Never report `PASS` when the target event never fired.** Zero TNT on both forbidden and allowed days proves nothing. A `/kill` test while teleport resist is active (`respawned: false`) is invalid.
5. **Never ignore hidden exceptions in `latest.log`.** Always scan logs for `ConcurrentModificationException`, `NullPointerException`, `MixinApplyError`, KubeJS Rhino errors (`TypeError`, `ReferenceError`), and `Resource reload failed` even if a fixture printed `PASS`.
6. **Never test a stale copy or mutate the live `newGame` save.** Always verify JAR/script/config hashes before running, use isolated trial copies, and clean them up afterward.

## 2. Mandatory 4-Case Test Design Matrix

| Case Type | What It Must Prove | Concrete Modpack Example |
| --- | --- | --- |
| **Positive control** | The fixture actually triggers the real behavior/event. | Zombie throws TNT on Day 12; `/kill` completes with `died=true, respawned=true`. |
| **Negative control & Invariants** | No collateral damage, no duplication, no false positives. | Armor & kits stay `1 -> 1` (never `1 -> 2`); `squad_ally` / `easy_npc:*` untouched; non-Soulbound shovel drops. |
| **Boundary / Off-by-one** | Exact cutoff on the **authoritative** counter (`N-1, N, N+1`). | InControl `daycounter` at `0, 4, 5` (since `maxdaycount` is exclusive); stack NBT types (`1s` vs `1.0d`). |
| **Lifecycle & Exception path** | Malformed input, reload, chunk unload, and missing deps fail loudly and cleanly. | Bad JSON/config exits non-zero; unguarded client import caught; missing root returns exit `2`. |

## 3. Choosing a Real Entry Point

| Question to Answer | Required Test Path |
| --- | --- |
| Pure math / boundary curve? | Call the function on the real JAR or isolated data fixture (label as function-level only). |
| Event, command, or hook wiring? | Fire the real Forge event or command lifecycle (state any simulated part explicitly). |
| Mob combat / dig / climb / dodge / throw? | Let `GoalSelector` run autonomously for enough ticks; measure positions, targets, projectiles, and damage after fuse/impact (e.g., TNT 52t fuse). |
| Death/respawn, chunk reload, loot chests? | Prove the transition occurred and diff before/after counts, slots, and NBT. Distinguish calling a budget function from opening real structure chests. |
| Tooltips, UI buttons, animations, client mixins? | Run an isolated Prism client copy; clearly distinguish automated client fixture vs. human visual/GUI checks. |

Follow `e2e_test/README.md` and `.agents/rules/modpack-conventions.md` (3-layer pattern: **Runner** -> **Fixture JSONL** -> **Offline Verifier**). Always clean temporary worlds/instances once evidence is recorded.

## 4. Bundled Python Gate Scripts (Mandatory Before & After)

### A. Pre-Test Sync & Integrity Gate (`verify_pack_sync.py`)
Confirms JAR SHA-256 parity across `minecraft/mods/`, `e2e_test/server/mods/`, optional `--trial-dir`, and optional `--build-libs-root`, checks target `--files`, and blocks forbidden legacy mods (`improvedmobs-*`, `epicsiegemod-*`):

```powershell
python -B ".agents/skills/modpack-behavior-audit/scripts/verify_pack_sync.py" --root "."
# Include an isolated trial copy and specific modified scripts/configs:
python -B ".agents/skills/modpack-behavior-audit/scripts/verify_pack_sync.py" --root "." --trial-dir "<trial_mc_dir>" --files "config/incontrol/phases.json" "kubejs/startup_scripts/kubejs/mechanics/persist_player_data_on_clone.js"
```

### B. Post-Test Evidence & Exception Gate (`audit_test_evidence.py`)
Scans `latest.log`, JSON results (`pg-results.json` or `client-results.json`), and optional JSONL traces to block hollow passes, missing required cases, unexecuted lifecycles (`died`/`respawned` != `true`), item duplication (`after > before`), and hidden Java/Mixin/KubeJS exceptions:

```powershell
python -B ".agents/skills/modpack-behavior-audit/scripts/audit_test_evidence.py" --log "<latest.log>" --results "<results.json>" --require-cases "POS,NEG,BOUNDARY"
# Raw client log or JSONL trace check:
python -B ".agents/skills/modpack-behavior-audit/scripts/audit_test_evidence.py" --log "<latest.log>" --trace "<trace.jsonl>"
```

Exit codes for both scripts: `0` = `PASS`, `1` = `FAIL` or `INDETERMINATE`, `2` = invalid CLI input / missing file.

## 5. Verdict & Handoff Rules
- **`PASS`**: Positive + negative + boundary controls ran, invariants held across real transitions, `verify_pack_sync.py` and `audit_test_evidence.py` both exited `0`.
- **`FAIL`**: Any invariant violated, expected negative control missed, required case absent/failed, or unallowed exception found in logs.
- **`UNVERIFIED`** (`CHƯA XÁC NHẬN` / `CHƯA KIỂM CHỨNG GUI`): Positive control did not fire, credentials/API key absent, or human GUI/visual inspection required. State explicitly what was **not** tested.
- **Keep reports actionable**: List gameplay-impacting failures first with reproduction steps, expected vs. measured values, file/log paths, and exact snapshot SHA-256. Never edit gameplay source, live configs, saves, or Git without user approval.
