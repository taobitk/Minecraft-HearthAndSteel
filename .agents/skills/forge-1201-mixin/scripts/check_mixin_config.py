#!/usr/bin/env python3
"""Validator for Sponge Mixin configs (*.mixins.json) and packaged JARs in Forge 1.20.1 mods."""

from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from pathlib import Path

_JAVA_TOKEN_RE = re.compile(
    r"//[^\n]*|/\*[\s\S]*?\*/|\"(?:\\.|[^\"\\])*\"|'(?:\\.|[^'\\])*'"
)
_LOWER_AT_RE = re.compile(
    r'@At\s*\(\s*(?:value\s*=\s*)?"(head|tail|return|invoke|new|field|jump|load|store|constant)"'
)
_JAVA_NAME_RE = re.compile(r"[\w$]+(?:\.[\w$]+)*")


def strip_java_comments(text: str) -> str:
    """Replace // and /* ... */ comments with whitespace while preserving literals and newlines."""

    def _repl(match: re.Match[str]) -> str:
        tok = match.group(0)
        if tok.startswith(("\"", "'")):
            return tok
        return re.sub(r"[^\n]", " ", tok)

    return _JAVA_TOKEN_RE.sub(_repl, text)


def find_annotation_blocks(code: str, annotation: str) -> list[str]:
    """Extract balanced-parenthesis argument blocks for annotations such as @Inject(...)."""
    blocks: list[str] = []
    pattern = re.compile(re.escape(annotation) + r"\s*\(")
    pos = 0
    while True:
        match = pattern.search(code, pos)
        if not match:
            break
        start = match.end() - 1
        depth = 0
        in_str: str | None = None
        escaped = False
        end = start
        for idx in range(start, len(code)):
            ch = code[idx]
            if in_str:
                if escaped:
                    escaped = False
                elif ch == "\\":
                    escaped = True
                elif ch == in_str:
                    in_str = None
                continue
            if ch in ("\"", "'"):
                in_str = ch
            elif ch == "(":
                depth += 1
            elif ch == ")":
                depth -= 1
                if depth == 0:
                    end = idx + 1
                    break
        if depth == 0:
            blocks.append(code[start:end])
            pos = end
        else:
            pos = match.end()
    return blocks


def is_valid_mod_root(root: Path) -> bool:
    return (root / "src").is_dir() and any(
        (root / name).is_file() for name in ("build.gradle", "build.gradle.kts")
    )


def unfold_manifest(text: str) -> str:
    return re.sub(r"\r?\n ", "", text)


def validate_jar(
    jar_path: Path,
    declared_configs: list[tuple[str, dict]],
    errors: list[str],
    warnings: list[str],
) -> None:
    if not jar_path.exists():
        errors.append(f"JAR not found: {jar_path}")
        return
    try:
        with zipfile.ZipFile(jar_path, "r") as zf:
            names = set(zf.namelist())
            manifest_text = ""
            if "META-INF/MANIFEST.MF" in names:
                manifest_text = unfold_manifest(
                    zf.read("META-INF/MANIFEST.MF").decode("utf-8", errors="replace")
                )
            else:
                errors.append(f"{jar_path.name}: missing META-INF/MANIFEST.MF.")

            main_attributes = re.split(r"\r?\n\r?\n", manifest_text, maxsplit=1)[0]
            m_cfg = re.search(r"^MixinConfigs:[ \t]*(.+)$", main_attributes, re.I | re.M)
            manifest_configs = (
                {c.strip() for c in m_cfg.group(1).split(",") if c.strip()}
                if m_cfg
                else set()
            )

            for cfg_name, cfg in declared_configs:
                if cfg_name not in names:
                    errors.append(f"{jar_path.name}: missing mixin config {cfg_name}.")
                else:
                    try:
                        packaged_config = json.loads(zf.read(cfg_name))
                    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
                        errors.append(f"{jar_path.name}: invalid JSON in {cfg_name} ({exc}).")
                    else:
                        if packaged_config != cfg:
                            errors.append(f"{jar_path.name}: packaged {cfg_name} differs from source.")
                if cfg_name not in manifest_configs:
                    errors.append(
                        f"{jar_path.name}: META-INF/MANIFEST.MF MixinConfigs does not list {cfg_name}."
                    )
                refmap = cfg.get("refmap")
                if refmap and refmap not in names:
                    errors.append(f"{jar_path.name}: missing declared refmap {refmap}.")
                pkg = cfg.get("package", "")
                if not pkg:
                    continue
                pkg_path = pkg.replace(".", "/")
                for bucket in ("mixins", "client", "server"):
                    entries = cfg.get(bucket, [])
                    if not isinstance(entries, list):
                        continue
                    for entry in entries:
                        class_rel = f"{pkg_path}/{entry.replace('.', '/')}.class"
                        if class_rel not in names:
                            errors.append(
                                f"{jar_path.name} [{cfg_name}/{bucket}]: missing packaged class {class_rel}."
                            )
    except (OSError, zipfile.BadZipFile) as exc:
        errors.append(f"{jar_path.name}: invalid JAR archive ({exc})")


def validate_mod_mixins(root: Path, require_config: bool = False, jar_path: Path | None = None) -> int:
    if not root.exists() or not root.is_dir():
        print(f"[ERROR] Directory not found: {root}")
        return 2
    if not is_valid_mod_root(root):
        print(f"[ERROR] Not a valid mod project root (missing build.gradle/build.gradle.kts/src): {root}")
        return 2

    res_root = root / "src" / "main" / "resources"
    java_root = root / "src" / "main" / "java"
    build_gradle = root / "build.gradle"
    build_gradle_kts = root / "build.gradle.kts"
    build_file = build_gradle if build_gradle.exists() else (build_gradle_kts if build_gradle_kts.exists() else None)
    build_text = strip_java_comments(build_file.read_text(encoding="utf-8", errors="replace")) if build_file else ""

    errors: list[str] = []
    warnings: list[str] = []

    configs = sorted(res_root.glob("*.mixins.json")) if res_root.exists() else []
    if not configs:
        if require_config or jar_path is not None:
            print(f"[FAIL]  No *.mixins.json found under {res_root} for --require-config or --jar")
            return 1

    registered_files: set[Path] = set()
    parsed_configs: list[tuple[str, dict]] = []

    for cfg_path in configs:
        try:
            cfg = json.loads(cfg_path.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError) as exc:
            errors.append(f"{cfg_path.name}: invalid JSON ({exc})")
            continue

        if not isinstance(cfg, dict):
            errors.append(f"{cfg_path.name}: expected a JSON object.")
            continue
        pkg = cfg.get("package", "")
        if not isinstance(pkg, str) or not _JAVA_NAME_RE.fullmatch(pkg):
            errors.append(f"{cfg_path.name}: 'package' must be a Java package name.")
            continue

        if cfg.get("compatibilityLevel") != "JAVA_17":
            warnings.append(f"{cfg_path.name}: compatibilityLevel={cfg.get('compatibilityLevel')!r} (expected 'JAVA_17').")

        refmap = cfg.get("refmap")
        if "refmap" in cfg and not isinstance(refmap, str):
            errors.append(f"{cfg_path.name}: 'refmap' must be a string.")
            continue
        if not refmap:
            warnings.append(f"{cfg_path.name}: missing 'refmap' field (needed for production SRG remapping).")
        elif build_file and refmap not in build_text:
            warnings.append(f"{cfg_path.name}: refmap '{refmap}' is not referenced in {build_file.name}.")

        if build_file and cfg_path.name not in build_text:
            warnings.append(f"{cfg_path.name}: config filename is not referenced in {build_file.name} (config/MixinConfigs).")

        pkg_dir = java_root / Path(*pkg.split("."))
        config_valid = True
        for bucket in ("mixins", "client", "server"):
            entries = cfg.get(bucket, [])
            if not isinstance(entries, list):
                errors.append(f"{cfg_path.name}: '{bucket}' must be a JSON array.")
                config_valid = False
                continue
            for entry in entries:
                if not isinstance(entry, str) or not _JAVA_NAME_RE.fullmatch(entry):
                    errors.append(f"{cfg_path.name} [{bucket}]: invalid Mixin class name {entry!r}.")
                    config_valid = False
                    continue
                parts = entry.split(".")
                outer_name = parts[-1].split("$", 1)[0]
                rel_parts = parts[:-1] + [outer_name]
                java_file = (pkg_dir / Path(*rel_parts)).with_suffix(".java")
                if not java_file.exists():
                    errors.append(
                        f"{cfg_path.name} [{bucket}]: missing source file {java_file.relative_to(root).as_posix()}"
                    )
                    continue
                registered_files.add(java_file.resolve())
                raw_src = java_file.read_text(encoding="utf-8", errors="replace")
                code = strip_java_comments(raw_src)
                if "@Mixin" not in code:
                    warnings.append(f"{cfg_path.name} [{bucket}]: {java_file.name} does not contain @Mixin.")
                if bucket in ("mixins", "server") and "net.minecraft.client." in code:
                    errors.append(
                        f"{cfg_path.name} [{bucket}]: {java_file.name} references net.minecraft.client.* "
                        f"but is not in the 'client' array (dedicated server crash risk)."
                    )
                if "@Overwrite" in code:
                    warnings.append(f"{cfg_path.name} [{bucket}]: {java_file.name} uses @Overwrite (high mod-conflict risk).")
                for m_at in _LOWER_AT_RE.finditer(code):
                    warnings.append(
                        f"{cfg_path.name} [{bucket}]: {java_file.name} uses lowercase @At(\"{m_at.group(1)}\"); "
                        f"use uppercase '{m_at.group(1).upper()}'."
                    )
                for block in find_annotation_blocks(code, "@Inject"):
                    has_init = bool(re.search(r'method\s*=\s*(?:\{\s*[^}]*)?"[^"]*<init>[^"]*"', block))
                    has_head = bool(re.search(r'@At\s*\(\s*(?:value\s*=\s*)?"HEAD"', block))
                    if has_init and has_head:
                        warnings.append(
                            f"{cfg_path.name} [{bucket}]: {java_file.name} injects <init> at HEAD "
                            f"(forbidden before super(); prefer TAIL or RETURN)."
                        )
        if config_valid:
            parsed_configs.append((cfg_path.name, cfg))

    # Reverse orphan scan: detect @Mixin classes under src/main/java not registered in any *.mixins.json
    if java_root.exists():
        for jf in sorted(java_root.rglob("*.java")):
            if jf.resolve() in registered_files:
                continue
            code = strip_java_comments(jf.read_text(encoding="utf-8", errors="replace"))
            if re.search(r"@Mixin\s*\(", code):
                rel = jf.relative_to(root).as_posix()
                warnings.append(f"Orphan @Mixin class not registered in any *.mixins.json: {rel}")

    if jar_path is not None:
        validate_jar(jar_path.resolve(), parsed_configs, errors, warnings)

    if not configs and not warnings:
        print(f"[SKIP]  Valid project root without *.mixins.json under {res_root}")
        return 0

    jar_note = f", jar={jar_path.name}" if jar_path is not None else ""
    print(f"=== Mixin Config Check: {root.name} ({len(configs)} config(s){jar_note}) ===")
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
    parser = argparse.ArgumentParser(description="Validate Forge 1.20.1 *.mixins.json configs and packaged JARs.")
    parser.add_argument("mod_dir", type=Path, help="Path to the Forge 1.20.1 mod root directory")
    parser.add_argument(
        "--require-config",
        action="store_true",
        help="Fail with exit code 1 if no *.mixins.json exists under src/main/resources",
    )
    parser.add_argument(
        "--jar",
        type=Path,
        default=None,
        help="Optional packaged mod JAR to verify MixinConfigs manifest, refmap, and compiled classes",
    )
    args = parser.parse_args()
    return validate_mod_mixins(args.mod_dir.resolve(), args.require_config, args.jar)


if __name__ == "__main__":
    sys.exit(main())
