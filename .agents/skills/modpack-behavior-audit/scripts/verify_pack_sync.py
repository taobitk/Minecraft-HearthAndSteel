#!/usr/bin/env python3
"""Pre-test integrity gate for Hearth & Steel modpack runs.

Verifies SHA-256 parity of target JARs (and optional config/script files) across
minecraft/, e2e_test/server/, an optional isolated trial copy, and optional Gradle
build outputs. Fails if forbidden legacy mods (improvedmobs/epicsiegemod) are present.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

DEFAULT_JARS = ("combat_ai_mod-1.0.0.jar", "hearth_tweaks_mod-1.0.0.jar")
FORBIDDEN_PREFIXES = ("improvedmobs-", "epicsiegemod-")


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def check_forbidden(mods_dir: Path, label: str, errors: list[str]) -> None:
    if not mods_dir.is_dir():
        return
    for jar in sorted(mods_dir.glob("*.jar")):
        low = jar.name.lower()
        if any(low.startswith(prefix) for prefix in FORBIDDEN_PREFIXES):
            errors.append(f"Forbidden legacy mod present in {label}: {jar.name}")


def find_built_jar(build_libs_root: Path, jar_name: str) -> Path | None:
    """Locate <mod_dir>/build/libs/<jar_name> under a multi-mod source root."""
    if not build_libs_root.is_dir():
        return None
    direct = build_libs_root / "build" / "libs" / jar_name
    if direct.is_file():
        return direct
    for candidate in sorted(build_libs_root.glob(f"*/build/libs/{jar_name}")):
        if candidate.is_file():
            return candidate
    return None


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify modpack JAR and file sync before testing.")
    parser.add_argument("--root", type=Path, default=Path("."), help="Modpack root directory containing minecraft/")
    parser.add_argument("--jars", nargs="+", default=list(DEFAULT_JARS), help="Target JAR filenames to verify")
    parser.add_argument("--trial-dir", type=Path, default=None, help="Optional isolated trial minecraft/ directory")
    parser.add_argument(
        "--build-libs-root",
        type=Path,
        default=None,
        help="Optional custom mod source root (e.g. D:\\project\\minecraftCustomMod) to detect stale installed JARs",
    )
    parser.add_argument(
        "--files",
        nargs="+",
        default=[],
        help="Optional relative paths under minecraft/ to hash and compare with --trial-dir",
    )
    parser.add_argument("--json", action="store_true", help="Output JSON report")
    args = parser.parse_args()

    root = args.root.resolve()
    mc_dir = root / "minecraft"
    mc_mods = mc_dir / "mods"
    if not root.is_dir() or not mc_mods.is_dir():
        msg = f"[ERROR] Invalid modpack root or missing minecraft/mods: {root}"
        if args.json:
            print(json.dumps({"status": "ERROR", "errors": [msg]}, indent=2))
        else:
            print(msg)
        return 2

    e2e_mods = root / "e2e_test" / "server" / "mods"
    trial_dir = args.trial_dir.resolve() if args.trial_dir else None
    trial_mods = trial_dir / "mods" if trial_dir else None

    if trial_dir is not None and not trial_dir.is_dir():
        msg = f"[ERROR] --trial-dir does not exist: {trial_dir}"
        if args.json:
            print(json.dumps({"status": "ERROR", "errors": [msg]}, indent=2))
        else:
            print(msg)
        return 2

    errors: list[str] = []
    warnings: list[str] = []
    jar_rows: list[dict] = []
    file_rows: list[dict] = []

    check_forbidden(mc_mods, "minecraft/mods", errors)
    if e2e_mods.is_dir():
        check_forbidden(e2e_mods, "e2e_test/server/mods", errors)
    if trial_mods is not None:
        check_forbidden(trial_mods, f"{trial_dir}/mods", errors)

    for jar_name in args.jars:
        row: dict = {"jar": jar_name, "hashes": {}}
        src_jar = mc_mods / jar_name
        if not src_jar.is_file():
            errors.append(f"Missing JAR in minecraft/mods: {jar_name}")
            jar_rows.append(row)
            continue
        src_hash = sha256_file(src_jar)
        row["hashes"]["minecraft/mods"] = src_hash

        if e2e_mods.is_dir():
            e2e_jar = e2e_mods / jar_name
            if not e2e_jar.is_file():
                errors.append(f"Missing JAR in e2e_test/server/mods: {jar_name}")
            else:
                e2e_hash = sha256_file(e2e_jar)
                row["hashes"]["e2e_test/server/mods"] = e2e_hash
                if e2e_hash != src_hash:
                    errors.append(
                        f"SHA-256 mismatch for {jar_name}: minecraft/mods={src_hash[:12]} "
                        f"vs e2e_test/server/mods={e2e_hash[:12]}"
                    )

        if trial_mods is not None:
            t_jar = trial_mods / jar_name
            if not t_jar.is_file():
                errors.append(f"Missing JAR in trial mods ({trial_mods}): {jar_name}")
            else:
                t_hash = sha256_file(t_jar)
                row["hashes"]["trial/mods"] = t_hash
                if t_hash != src_hash:
                    errors.append(
                        f"SHA-256 mismatch for {jar_name}: minecraft/mods={src_hash[:12]} "
                        f"vs trial/mods={t_hash[:12]}"
                    )

        if args.build_libs_root is not None:
            built = find_built_jar(args.build_libs_root.resolve(), jar_name)
            if built is None:
                warnings.append(f"No built JAR found for {jar_name} under {args.build_libs_root}")
            else:
                b_hash = sha256_file(built)
                row["hashes"]["build/libs"] = b_hash
                if b_hash != src_hash:
                    errors.append(
                        f"Stale installed JAR for {jar_name}: minecraft/mods={src_hash[:12]} "
                        f"vs build/libs={b_hash[:12]}"
                    )

        jar_rows.append(row)

    for rel in args.files:
        rel_norm = rel.replace("\\", "/").lstrip("/")
        src_file = mc_dir / rel_norm
        frow: dict = {"file": rel_norm, "hashes": {}}
        if not src_file.is_file():
            errors.append(f"Missing file under minecraft/: {rel_norm}")
            file_rows.append(frow)
            continue
        f_hash = sha256_file(src_file)
        frow["hashes"]["minecraft"] = f_hash
        if trial_dir is not None:
            t_file = trial_dir / rel_norm
            if not t_file.is_file():
                errors.append(f"Missing file in trial dir: {rel_norm}")
            else:
                tf_hash = sha256_file(t_file)
                frow["hashes"]["trial"] = tf_hash
                if tf_hash != f_hash:
                    errors.append(
                        f"SHA-256 mismatch for {rel_norm}: minecraft={f_hash[:12]} vs trial={tf_hash[:12]}"
                    )
        file_rows.append(frow)

    status = "FAIL" if errors else "PASS"
    payload = {
        "status": status,
        "jars": jar_rows,
        "files": file_rows,
        "warnings": warnings,
        "errors": errors,
    }

    if args.json:
        print(json.dumps(payload, indent=2))
    else:
        print(f"=== Pack Sync Check: {root.name} ===")
        for row in jar_rows:
            if row["hashes"]:
                summary = " | ".join(f"{k}={v[:12]}" for k, v in row["hashes"].items())
                print(f"  [JAR]  {row['jar']}: {summary}")
        for frow in file_rows:
            if frow["hashes"]:
                summary = " | ".join(f"{k}={v[:12]}" for k, v in frow["hashes"].items())
                print(f"  [FILE] {frow['file']}: {summary}")
        for w in warnings:
            print(f"[WARN]  {w}")
        for e in errors:
            print(f"[ERROR] {e}")
        print(f"[{status}] {len(errors)} error(s), {len(warnings)} warning(s).")
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
