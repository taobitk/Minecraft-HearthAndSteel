---
name: forge-1201-modding
description: Develop, debug, and verify Minecraft Forge 1.20.1 (47.4.x, Java 17) mods such as combat_ai_mod and hearth_tweaks_mod. Prevents NeoForge 1.21+ / MC 26.x API leaks, covers DeferredRegister, event buses, Forge GameTest, and mob AI Goal rules.
---

# Forge 1.20.1 Modding (`47.4.x` / Java 17)

Use this skill when editing Java mod projects targeting **Minecraft 1.20.1 + Forge 47.x** (e.g., `D:\project\minecraftCustomMod\combat_ai_mod`, `hearth_tweaks_mod`, `shield_mod_project`). Do **not** mix NeoForge 1.21+ or MC 26.x APIs into these mods.

## 1. Platform Signature & Build
- **Toolchain**: Java 17 (`java.toolchain.languageVersion = JavaLanguageVersion.of(17)`).
- **Compile vs. runtime Forge version**: Hearth & Steel runs **Forge `47.4.10`** at runtime. Individual mods may compile against Forge `47.2.0` or `47.4.x` (`47.*` line) — keep compile and runtime checks separate and always verify runtime behavior on the `47.4.10` pack.
- **Plugin**: `net.minecraftforge.gradle` (`[6.0,6.2)`), ForgeGradle 6 (`build.gradle` or `build.gradle.kts`).
- **Metadata**: `src/main/resources/META-INF/mods.toml` (never `neoforge.mods.toml`).
- **Build command (Windows PowerShell)**:
  ```powershell
  Set-Location "D:\project\minecraftCustomMod\<mod_dir>"
  .\gradlew.bat build --no-daemon
  # Use --offline if MCPRepo times out:
  .\gradlew.bat build --offline --no-daemon
  ```
- **Pack separation**: Keep `combat_ai_mod` focused on Squad AI, Origins S1/S2/S3, and unified hostile `mobai`. Place unrelated utility/UI mixins in `hearth_tweaks_mod`.

## 2. Forge 1.20.1 vs. NeoForge 1.21+ Pitfalls

| Wrong (NeoForge / 1.21+ / 26.x) | Correct (Forge 1.20.1) |
| --- | --- |
| `net.neoforged.*` | `net.minecraftforge.*` |
| `META-INF/neoforge.mods.toml` | `META-INF/mods.toml` |
| `[[mixins]]` inside `mods.toml` | Configure `mixins.json` via Gradle/manifest only |
| Constructor-injected `IEventBus` | `FMLJavaModLoadingContext.get().getModEventBus()` |
| `DeferredBlock` / `DeferredItem` | `RegistryObject<T>` with `DeferredRegister<T>` |
| `BuiltInRegistries.BLOCK` in DeferredRegister | `ForgeRegistries.BLOCKS` |
| `ResourceLocation.fromNamespaceAndPath(ns, p)` | `new ResourceLocation(ns, p)` |
| `data/<modid>/loot_table/`, `tag/block/` | Plural paths: `loot_tables/`, `tags/blocks/`, `tags/items/` |
| Java 21 / Java 25 toolchain | Java 17 |

## 3. Event Buses
- **Mod lifecycle bus** (`FMLJavaModLoadingContext.get().getModEventBus()`): `RegisterEvent`, `FMLCommonSetupEvent`, `FMLClientSetupEvent`, `EntityAttributeCreationEvent`, `BuildCreativeModeTabContentsEvent`.
- **Gameplay bus** (`MinecraftForge.EVENT_BUS`): ticks, combat, spawns, entity death, commands, block interactions.
- **Dedicated-server safety**: Never import or call `net.minecraft.client.*` (including FQN calls) inside common/server classes. Gate client hooks behind `@Mod.EventBusSubscriber(value = Dist.CLIENT, ...)` or `DistExecutor`.

## 4. Mob AI (`Goal` / `GoalSelector`) Safety
- Use 1.20.1 Mojang/SRG names (`Goal`, `GoalSelector`, `Mob.goalSelector`, `Mob.targetSelector`) — never 1.12.2 `EntityAIBase`.
- Never mutate `goalSelector.availableGoals` inside a goal's `tick()` (causes `ConcurrentModificationException`). Example: on `AbstractSkeleton`, calling `setItemSlot()` triggers `reassessWeaponGoal()` which alters `availableGoals` mid-tick — write directly to `Mob.handItems` (`f_21350_`) if swapping offhand/mainhand during AI ticks.
- Override `requiresUpdateEveryTick()` to return `true` when a goal depends on per-tick termination/unstuck timers.
- Always blacklist `easy_npc:*`, `squad_ally`, passive/utility mobs, and VFX entities in hostile AI goals.

## 5. Forge GameTest (Optional Automated In-World Tests)
When writing pure Java automated tests inside a Forge 1.20.1 mod:
- Annotate the test class with `@GameTestHolder(MODID)`.
- Method signature: `public static void myTest(GameTestHelper helper)` annotated with `@GameTest(...)`.
- Place `.nbt` structure templates under `src/main/resources/data/<modid>/structures/`.
- Completion helpers: `succeed()`, `succeedIf(...)`, `succeedWhen(...)`, `succeedOnTickWhen(...)`.
- Run with `.\gradlew.bat runGameTestServer --no-daemon` **only if `build.gradle` defines a `minecraft.runs {}` block** (currently configured in `shield_mod_project`, NOT in `combat_ai_mod` or `hearth_tweaks_mod`).
- For multi-scene modpack checks involving KubeJS or real client physics, prefer the isolated 3-layer E2E pattern in `.agents/rules/modpack-conventions.md`.

## 6. Three-Stage Verification
Always report `source check`, `build`, and `runtime` results separately:
1. **Source check**:
   ```powershell
   python ".agents/skills/forge-1201-modding/scripts/check_forge_mod.py" "D:\project\minecraftCustomMod\combat_ai_mod"
   ```
   Validates `gradle.properties` (`minecraft_version=1.20.1` strictly required, `forge_version` 47.x), Java 17 toolchain (`build.gradle` or `build.gradle.kts`), `META-INF/mods.toml`, plural 1.20.1 data paths, comment-stripped NeoForge/1.21+ markers, and unguarded `net.minecraft.client.*` references (including FQN calls).
2. **Build**: `.\gradlew.bat build --no-daemon` (or `--offline`).
3. **Runtime**: verify actual gameplay behavior on the Forge `47.4.10` pack (isolated E2E server or Prism copy).
