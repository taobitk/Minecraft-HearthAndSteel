---
name: mc-update-deps
description: Check Minecraft mod Gradle dependencies for newer compatible versions across Modrinth, CurseForge, and Maven repositories. Adapted for Forge 1.20.1 defaults using bundled Python scripts.
license: MIT
---

# Check & Update Mod Dependencies (`mc-update-deps`)

Use the bundled Python scripts under `scripts/` to query Modrinth, CurseForge, and Maven instead of hand-writing `curl` commands.

## Core Principles
- **Keep dependency sources stable**: Do not switch a dependency between Modrinth and CurseForge without user approval.
- **Verify loader & MC compatibility**: Always pass `--mc 1.20.1 --loader forge` for Hearth & Steel mods.
- **Prefer stable releases**: Avoid SNAPSHOT/alpha builds unless requested.
- **Update incrementally**: Bump one dependency at a time and run `.\gradlew.bat build --no-daemon` to verify.

## Usage (Windows PowerShell)

### 1. Batch check a Gradle project
```powershell
python ".agents/skills/mc-update-deps/scripts/check_all.py" --project-dir "D:\project\minecraftCustomMod\combat_ai_mod" --mc 1.20.1 --loader forge
# Machine-readable JSON:
python ".agents/skills/mc-update-deps/scripts/check_all.py" --project-dir "D:\project\minecraftCustomMod\combat_ai_mod" --mc 1.20.1 --loader forge --json
```
*Note*: `check_all.py` parses `${property}` dependency expressions backed by `gradle.properties`. Hardcoded versions in `build.gradle` (e.g., `maven.modrinth:mod:1.2.3-forge`) must be checked individually with the per-source scripts below.

### 2. Per-source checks
```powershell
# Modrinth slug
python ".agents/skills/mc-update-deps/scripts/check_modrinth.py" geckolib --mc 1.20.1 --loader forge --type release --top 5

# CurseForge numeric mod ID (requires CURSEFORGE_API_KEY env var or ~/.pakku/credentials)
python ".agents/skills/mc-update-deps/scripts/check_curseforge.py" 355044 --mc 1.20.1 --loader forge --top 5

# Direct Maven artifact (groupId:artifactId)
python ".agents/skills/mc-update-deps/scripts/check_maven.py" <maven-url> <group:artifact>
```

## Interpreting Results
- **Write-back line**: When a property carries a loader suffix (e.g., `1.2.3-forge,1.20.1`), copy the script's exact write-back line rather than only the bare upstream version.
- **`OK`**: Already on latest compatible version.
- **Skipped (`mavenLocal` / private repo)**: Normal — no public metadata source exists.
- **Failed (`HTTP 429` / network error)**: Built-in retry runs 3 times; re-check individually before concluding an artifact is missing.
- **CurseForge `API key` error**: Set `$env:CURSEFORGE_API_KEY` (from https://console.curseforge.com/) or `~/.pakku/credentials` (`curseforge_api_key`). Modrinth and Maven work without any key.
