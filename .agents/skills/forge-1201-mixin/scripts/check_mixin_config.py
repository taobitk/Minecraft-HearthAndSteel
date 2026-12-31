#!/usr/bin/env python3
"""Validator for Sponge Mixin configs (*.mixins.json) in Forge 1.20.1 mods."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path


def validate_mod_mixins(root: Path) -> int:
    res_root = root / "src" / "main" / "resources"
    java_root = root / "src" / "main" / "java"
    errors: list[str] = []
    warnings: list[str] = []

    configs = sorted(res_root.glob("*.mixins.json")) if res_root.exists() else []
    if not configs:
        print(f"[INFO] No *.mixins.json found under {res_root}")
        return 0

    for cfg_path in configs:
        try:
            cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
        except json.JSONDecodeError as exc:
            errors.append(f"{cfg_path.name}: invalid JSON ({exc})")
            continue

        pkg = cfg.get("package", "")
        if not pkg:
            errors.append(f"{cfg_path.name}: missing 'package' field.")
            continue

        if cfg.get("compatibilityLevel") != "JAVA_17":
            warnings.append(f"{cfg_path.name}: compatibilityLevel={cfg.get('compatibilityLevel')!r} (expected 'JAVA_17').")

        if not cfg.get("refmap"):
            warnings.append(f"{cfg_path.name}: missing 'refmap' field (needed for production SRG remapping).")

        pkg_dir = java_root / Path(*pkg.split("."))
        for bucket in ("mixins", "client", "server"):
            entries = cfg.get(bucket, [])
            if not isinstance(entries, list):
                errors.append(f"{cfg_path.name}: '{bucket}' must be a JSON array.")
                continue
            for entry in entries:
                java_file = pkg_dir / Path(*entry.split("."))
                java_file = java_file.with_suffix(".java")
                if not java_file.exists():
                    errors.append(f"{cfg_path.name} [{bucket}]: missing source file {java_file.relative_to(root).as_posix()}")
                    continue
                src = java_file.read_text(encoding="utf-8", errors="replace")
                if "@Mixin" not in src:
                    warnings.append(f"{cfg_path.name} [{bucket}]: {java_file.name} does not contain @Mixin.")
                if bucket in ("mixins", "server") and "import net.minecraft.client." in src:
                    errors.append(
                        f"{cfg_path.name} [{bucket}]: {java_file.name} imports net.minecraft.client.* "
                        f"but is not in the 'client' array (dedicated server crash risk)."
                    )
                if "@Overwrite" in src:
                    warnings.append(f"{cfg_path.name} [{bucket}]: {java_file.name} uses @Overwrite (high mod-conflict risk).")
                if 'method = "<init>"' in src and '@At("HEAD")' in src:
                    warnings.append(f"{cfg_path.name} [{bucket}]: {java_file.name} injects <init> at HEAD (verify post-super or use TAIL/RETURN).")

    print(f"=== Mixin Config Check: {root.name} ({len(configs)} config(s)) ===")
    for e in errors:
        print(f"[ERROR] {e}")
    for w in warnings:
        print(f"[WARN]  {w}")
    if not errors and not warnings:
        print("[PASS]  All mixin configs and source files passed.")
    elif not errors:
        print(f"[PASS]  0 errors, {len(warnings)} warning(s).")
    else:
        print(f"[FAIL]  {len(errors)} error(s), {len(warnings)} warning(s).")
    return 1 if errors else 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Forge 1.20.1 *.mixins.json configs.")
    parser.add_argument("mod_dir", type=Path, help="Path to the Forge 1.20.1 mod root directory")
    args = parser.parse_args()
    return validate_mod_mixins(args.mod_dir.resolve())


if __name__ == "__main__":
    sys.exit(main())
