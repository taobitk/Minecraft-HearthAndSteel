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

_JAVA_TOKEN_RE = re.compile(
    r"//[^\n]*|/\*[\s\S]*?\*/|\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'"
)


def strip_comments(text: str, *, keep_literals: bool = True) -> str:
    """Mask comments and optionally literals, preserving newlines."""

    def _repl(match: re.Match[str]) -> str:
        tok = match.group(0)
        if keep_literals and tok.startswith(("\"", "'")):
            return tok
        return re.sub(r"[^\n]", " ", tok)

    return _JAVA_TOKEN_RE.sub(_repl, text)


def check_mod(root: Path) -> int:
    errors: list[str] = []
    warnings: list[str] = []

    if not root.exists() or not root.is_dir():
        print(f"[ERROR] Directory not found: {root}")
        return 2

    gradle_props = root / "gradle.properties"
    build_gradle = root / "build.gradle"
    build_gradle_kts = root / "build.gradle.kts"
    build_file = build_gradle if build_gradle.exists() else (build_gradle_kts if build_gradle_kts.exists() else None)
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
        if "net.minecraftforge" not in toml_text and not re.search(r'modId\s*=\s*"forge"', toml_text):
            warnings.append("META-INF/mods.toml does not appear to declare a 'forge' dependency.")

    if gradle_props.exists():
        props = gradle_props.read_text(encoding="utf-8", errors="replace")
        m_mc = re.search(r"^\s*minecraft_version\s*=\s*(.+?)\s*$", props, re.MULTILINE)
        if not m_mc:
            warnings.append("gradle.properties does not declare minecraft_version; MC 1.20.1 target could not be confirmed.")
        else:
            mc_val = m_mc.group(1).strip()
            if "${" in mc_val:
                warnings.append(f"gradle.properties minecraft_version={mc_val} uses an unresolved expression.")
            elif mc_val != "1.20.1":
                errors.append(f"gradle.properties minecraft_version={mc_val} (Forge 1.20.1 target requires exactly '1.20.1').")

        m_forge = re.search(r"^\s*forge_version\s*=\s*(.+?)\s*$", props, re.MULTILINE)
        if m_forge:
            forge_val = m_forge.group(1).strip()
            if "${" in forge_val:
                warnings.append(f"gradle.properties forge_version={forge_val} uses an unresolved expression.")
            else:
                m_maj = re.match(r"^(\d+)", forge_val)
                if m_maj:
                    major = int(m_maj.group(1))
                    if major != 47:
                        errors.append(f"gradle.properties forge_version={forge_val} is incompatible with MC 1.20.1 (expected 47.x).")
                else:
                    errors.append(f"gradle.properties forge_version={forge_val} is not a Forge 47.x version.")
    else:
        warnings.append("Missing gradle.properties; MC/Forge versions could not be statically confirmed.")

    if build_file is not None:
        raw_build = build_file.read_text(encoding="utf-8", errors="replace")
        bg = strip_comments(raw_build)
        if "net.minecraftforge.gradle" not in bg:
            warnings.append(f"{build_file.name} does not reference net.minecraftforge.gradle.")
        build_code = strip_comments(raw_build, keep_literals=False)
        toolchains = re.findall(r"JavaLanguageVersion\.of\s*\(\s*(\d+)\s*\)", build_code)
        incompatible = sorted(set(toolchains) - {"17"})
        if incompatible:
            errors.append(f"{build_file.name} sets Java {' / '.join(incompatible)} toolchain; Forge 1.20.1 requires Java 17.")
        elif "17" not in toolchains and "sourceCompatibility" not in build_code:
            warnings.append(f"Could not confirm Java 17 toolchain in {build_file.name}.")
    else:
        errors.append("Missing build.gradle / build.gradle.kts.")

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
        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            errors.append(f"{mf.name}: invalid JSON ({exc})")
            continue
        if not isinstance(data, dict):
            errors.append(f"{mf.name}: expected a JSON object.")
            continue
        compat = data.get("compatibilityLevel")
        if compat != "JAVA_17":
            warnings.append(f"{mf.name}: compatibilityLevel={compat!r} (expected 'JAVA_17').")
        pkg = data.get("package", "")
        if isinstance(pkg, str) and pkg:
            pkg_prefix = "src/main/java/" + pkg.replace(".", "/") + "/"
            for entry in data.get("client", []) if isinstance(data.get("client"), list) else []:
                if not isinstance(entry, str):
                    continue
                outer = entry.split("$", 1)[0]
                client_mixin_paths.add(pkg_prefix + outer.replace(".", "/") + ".java")

    # Scan Java sources (comment-stripped) for NeoForge/1.21+ markers and unguarded client references
    java_root = root / "src" / "main" / "java"
    java_files = list(java_root.rglob("*.java")) if java_root.exists() else []
    for jf in java_files:
        rel = jf.relative_to(root).as_posix()
        raw_text = jf.read_text(encoding="utf-8", errors="replace")
        code = strip_comments(raw_text, keep_literals=False)
        for needle, msg in NEOFORGE_MARKERS:
            if needle in code:
                errors.append(f"{rel}: {msg} ('{needle}')")
        is_client_path = (
            "/client/" in rel
            or rel in client_mixin_paths
            or rel.endswith("Screen.java")
            or rel.endswith("Renderer.java")
            or rel.endswith("ClientHooks.java")
        )
        if not is_client_path and "net.minecraft.client." in code:
            has_guard = (
                "Dist.CLIENT" in code
                or "DistExecutor" in code
                or "@OnlyIn(Dist.CLIENT)" in code
            )
            if not has_guard:
                warnings.append(
                    f"{rel}: references net.minecraft.client.* outside /client/ without Dist.CLIENT/DistExecutor guard."
                )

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
