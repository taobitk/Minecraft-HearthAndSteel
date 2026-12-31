---
name: mc-update-deps
description: Check Minecraft mod Gradle dependencies for newer compatible versions across Modrinth, CurseForge, and Maven repositories. Adapted for Forge 1.20.1 defaults using bundled Python scripts.
license: MIT
---

# Check & Update Mod Dependencies (`mc-update-deps`)

Use the bundled Python scripts under `scripts/` to query Modrinth, CurseForge, and Maven instead of hand-writing `curl` commands.

## Core Principles
- **Keep dependency sources stable**: Do not switch a dependency between Modrinth and CurseForge without user approval.
- **Verify loader & MC compatibility**: `check_all.py` auto-detects `minecraft_version` from `gradle.properties` and the loader from `build.gradle(.kts)`; pass `--mc 1.20.1 --loader forge` explicitly if detection is ambiguous.
- **Release-only by default**: To allow prereleases explicitly, pass `--include-prerelease` to the batch or Maven script, or select `--type any|beta|alpha` on the Modrinth or CurseForge script. The batch still prefers a compatible release.
- **Update incrementally**: Bump one dependency at a time and run `.\gradlew.bat build --no-daemon` to verify.

## Usage (Windows PowerShell)

### 1. Batch check a Gradle project
```powershell
python ".agents/skills/mc-update-deps/scripts/check_all.py" --project-dir "D:\project\minecraftCustomMod\combat_ai_mod"
# Explicit target override + JSON output + optional prereleases:
python ".agents/skills/mc-update-deps/scripts/check_all.py" --project-dir "D:\project\minecraftCustomMod\combat_ai_mod" --mc 1.20.1 --loader forge --json
python ".agents/skills/mc-update-deps/scripts/check_all.py" --project-dir "<mod_dir>" --include-prerelease
```
*Parser coverage*: Supports Groovy and Kotlin syntax (`implementation`, `compileOnly`, `runtimeOnly`, `annotationProcessor`, `minecraft`), single or double quotes, optional `fg.deobf(...)` wrappers, `${property}` and hardcoded versions, and ignores `//` and `/* ... */` comments. Local `flatDir` coordinates (`blank:*`) and unresolved `${...}` expressions are reported as `skipped` (not silently dropped or counted as failures).

### 2. Per-source checks
The Modrinth and CurseForge scripts default to **`--mc 1.20.1 --loader forge`** (override explicitly for other targets). The Maven script reads the URL you provide and does not infer the target:
```powershell
# Modrinth slug (defaults to --type release --mc 1.20.1 --loader forge)
python ".agents/skills/mc-update-deps/scripts/check_modrinth.py" geckolib --top 5

# CurseForge numeric mod ID (requires CURSEFORGE_API_KEY env var or ~/.pakku/credentials)
python ".agents/skills/mc-update-deps/scripts/check_curseforge.py" 355044 --mc 1.20.1 --loader forge --top 5

# Direct Maven metadata URL (takes exactly one positional maven-metadata.xml URL)
python ".agents/skills/mc-update-deps/scripts/check_maven.py" "https://repo.spongepowered.org/repository/maven-public/org/spongepowered/mixin/maven-metadata.xml" --top 5
```

## Interpreting Results
- **Detected vs. queried**: Summary prints total `detected` dependencies separately from `queried` dependencies so `0` queried never masquerades as "all up to date".
- **Write-back line**: Preserves recognized Modrinth decorations (e.g., `-forge,1.20.1`) without duplicating loader suffixes. If the new version cannot be represented by the existing Gradle expression, inspect the coordinate before editing it.
- **Maven target**: Forge versions must match the selected Minecraft branch. In batch JSON, read `latest.compatible_latest` for the selected candidate. The other metadata fields describe the repository as a whole. For artifacts without a Minecraft target in their name or version, verify compatibility before applying any suggestion.
- **`OK`**: Already on latest compatible release.
- **Skipped (`blank:*`, `mavenLocal`, private group, prerelease-only)**: Expected when no public release metadata applies.
- **Failed (`HTTP 429` / network error)**: Built-in retry runs 3 times; re-check individually before concluding an artifact is missing.
- **CurseForge `API key` error**: Set `$env:CURSEFORGE_API_KEY` (from https://console.curseforge.com/) or `~/.pakku/credentials` (`curseforge_api_key`). Modrinth and Maven work without any key.
