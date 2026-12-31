#!/usr/bin/env python3
"""Static sanity checker for Minecraft Forge 1.20.1 (Java 17) mod projects."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

NEOFORGE_MARKERS = (
    ("net.neoforged", "NeoForge import/dependency detected in a Forge 1.20.1 mod"),
    ("neoforge.mods.toml", "NeoForge metadata file referenced instead of META-INF/mods.toml"),
    ("DeferredBlock", "NeoForge DeferredBlock used; use RegistryObject<Block> on Forge 1.20.1"),
    ("DeferredItem", "NeoForge DeferredItem used; use RegistryObject<Item> on Forge 1.20.1"),
    ("ResourceLocation.fromNamespaceAndPath", "1.21+ API; use new ResourceLocation(ns, path) on 1.20.1"),
)

SINGULAR_DATA_DIRS = ("loot_table", "recipe", "advancement", "function", "predicate", "item_modifier")


def check_mod(root: Path) -> int:
    errors: list[str] = []
    warnings: list[str] = []

    if not root.exists():
        print(f"[ERROR] Directory not found: {root}")
        return 2

    gradle_props = root / "gradle.properties"
    build_gradle = root / "build.gradle"
    mods_toml = root / "src" / "main" / "resources" / "META-INF" / "mods.toml"
    neoforge_toml = root / "src" / "main" / "resources" / "META-INF" / "neoforge.mods.toml"

    if neoforge_toml.exists():
        errors.append("Found META-INF/neoforge.mods.toml; Forge 1.20.1 requires META-INF/mods.toml.")
    if not mods_toml.exists():
        errors.append("Missing src/main/resources/META-INF/mods.toml.")
    else:
        toml_text = mods_toml.read_text(encoding="utf-8", errors="replace")
        if "[[mixins]]" in toml_text:
            warnings.append("META-INF/mods.toml contains [[mixins]], which is a NeoForge 1.21+ feature (not Forge 1.20.1 MDK).")
        if "net.minecraftforge" not in toml_text and 'modId="forge"' not in toml_text and "modId = \"forge\"" not in toml_text:
            warnings.append("META-INF/mods.toml does not appear to declare a 'forge' dependency.")

    if gradle_props.exists():
        props = gradle_props.read_text(encoding="utf-8", errors="replace")
        m_mc = re.search(r"^minecraft_version\s*=\s*(.+)$", props, re.MULTILINE)
        if m_mc and not m_mc.group(1).strip().startswith("1.20.1"):
            warnings.append(f"gradle.properties minecraft_version={m_mc.group(1).strip()} (expected 1.20.1).")

    if build_gradle.exists():
        bg = build_gradle.read_text(encoding="utf-8", errors="replace")
        if "net.minecraftforge.gradle" not in bg:
            warnings.append("build.gradle does not reference net.minecraftforge.gradle.")
        if re.search(r"JavaLanguageVersion\.of\(\s*(21|25)\s*\)", bg):
            errors.append("build.gradle sets Java 21/25 toolchain; Forge 1.20.1 requires Java 17.")
        elif "JavaLanguageVersion.of(17)" not in bg and "sourceCompatibility" not in bg:
            warnings.append("Could not confirm Java 17 toolchain in build.gradle.")
    else:
        errors.append("Missing build.gradle.")

    # Check data/ for 1.21+ singular folder names
    data_root = root / "src" / "main" / "resources" / "data"
    if data_root.exists():
        for ns_dir in data_root.iterdir():
            if not ns_dir.is_dir():
                continue
            for bad in SINGULAR_DATA_DIRS:
                if (ns_dir / bad).is_dir():
                    warnings.append(f"Found 1.21+ singular folder data/{ns_dir.name}/{bad}; 1.20.1 uses plural names.")
            tags_dir = ns_dir / "tags"
            if tags_dir.is_dir():
                for bad_tag in ("block", "item", "entity_type", "fluid"):
                    if (tags_dir / bad_tag).is_dir():
                        warnings.append(f"Found 1.21+ singular tag folder data/{ns_dir.name}/tags/{bad_tag}; 1.20.1 uses plural.")

    # Quick sanity check on any *.mixins.json and collect verified client-only mixin paths
    res_root = root / "src" / "main" / "resources"
    mixin_files = list(res_root.glob("*.mixins.json")) if res_root.exists() else []
    client_mixin_paths: set[str] = set()
    for mf in mixin_files:
        try:
            data = json.loads(mf.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"{mf.name}: invalid JSON ({exc})")
            continue
        compat = data.get("compatibilityLevel")
        if compat != "JAVA_17":
            warnings.append(f"{mf.name}: compatibilityLevel={compat!r} (expected 'JAVA_17').")
        pkg = data.get("package", "")
        if pkg:
            pkg_prefix = "src/main/java/" + pkg.replace(".", "/") + "/"
            for entry in data.get("client", []) if isinstance(data.get("client"), list) else []:
                client_mixin_paths.add(pkg_prefix + entry.replace(".", "/") + ".java")

    # Scan Java sources for NeoForge/1.21+ markers and unguarded client imports
    java_root = root / "src" / "main" / "java"
    java_files = list(java_root.rglob("*.java")) if java_root.exists() else []
    for jf in java_files:
        rel = jf.relative_to(root).as_posix()
        text = jf.read_text(encoding="utf-8", errors="replace")
        for needle, msg in NEOFORGE_MARKERS:
            if needle in text:
                errors.append(f"{rel}: {msg} ('{needle}')")
        is_client_path = (
            "/client/" in rel
            or rel in client_mixin_paths
            or rel.endswith("Screen.java")
            or rel.endswith("Renderer.java")
            or rel.endswith("ClientHooks.java")
        )
        if not is_client_path and "import net.minecraft.client." in text:
            if "Dist.CLIENT" not in text and "DistExecutor" not in text:
                warnings.append(f"{rel}: imports net.minecraft.client.* outside /client/ without Dist.CLIENT/DistExecutor guard.")

    print(f"=== Forge 1.20.1 Check: {root.name} ({len(java_files)} java files, {len(mixin_files)} mixin configs) ===")
    for e in errors:
        print(f"[ERROR] {e}")
    for w in warnings:
        print(f"[WARN]  {w}")
    if not errors and not warnings:
        print("[PASS]  All static Forge 1.20.1 checks passed.")
    elif not errors:
        print(f"[PASS]  0 errors, {len(warnings)} warning(s).")
    else:
        print(f"[FAIL]  {len(errors)} error(s), {len(warnings)} warning(s).")
    return 1 if errors else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Static checker for Forge 1.20.1 mod directories.")
    parser.add_argument("mod_dir", type=Path, help="Path to the Forge 1.20.1 mod root directory")
    args = parser.parse_args()
    return check_mod(args.mod_dir.resolve())


if __name__ == "__main__":
    sys.exit(main())
