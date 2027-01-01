#!/usr/bin/env python3
"""Post-test evidence and log auditor for Hearth & Steel modpack checks.

Detects hollow passes, missing required cases, unexecuted lifecycle transitions
(e.g. died/respawned == false), item duplication across death/respawn (after > before),
and hidden Java/Mixin/KubeJS exceptions inside latest.log or JSONL traces.
"""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

FATAL_LOG_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("ConcurrentModificationException", re.compile(r"ConcurrentModificationException")),
    ("NullPointerException", re.compile(r"\bNullPointerException\b")),
    ("ClassCastException", re.compile(r"\bClassCastException\b")),
    ("NoSuchMethodError", re.compile(r"\bNoSuchMethodError\b")),
    ("NoSuchFieldError", re.compile(r"\bNoSuchFieldError\b")),
    ("MixinApplyError", re.compile(r"\bMixinApplyError\b")),
    ("InvalidMixinException", re.compile(r"\bInvalidMixinException\b")),
    ("MixinTransformerError", re.compile(r"\bMixinTransformerError\b")),
    ("InvalidDistClassLoad", re.compile(r"Attempted to load class .+ for invalid dist")),
    ("ServerTickCrash", re.compile(r"Exception in server tick loop")),
    ("ServerHangWatchdog", re.compile(r"\bServerHangWatchdog\b")),
    ("DatapackLoadFailure", re.compile(r"Failed to load datapacks")),
    ("ResourceReloadFailed", re.compile(r"Resource reload failed")),
    ("InvalidResourcePackInfo", re.compile(r"Failed to load a valid ResourcePackInfo")),
    ("KubeJSLoadError", re.compile(r"Error loading KubeJS")),
    ("RhinoException", re.compile(r"\bRhinoException\b")),
    ("JavaException", re.compile(r"\bJavaException:")),
    ("JSSyntaxError", re.compile(r"\bSyntaxError:")),
    ("JSReferenceError", re.compile(r"\bReferenceError:")),
    ("JSTypeError", re.compile(r"\bTypeError:")),
    ("KubeJSLoggedError", re.compile(r"\[KubeJS [^]]*?/ERROR\]")),
)

BUILTIN_ALLOW_PATTERNS: tuple[re.Pattern[str], ...] = (
    re.compile(r"Failed at connecting Epic Fight web server: java\.net\.ConnectException"),
)

INLINE_COD_MOBAI_RE = re.compile(r"\[COD_MOBAI\]\s+(\{.+\})")
RESULT_FLAGS = ("pass", "passed", "ok")


def total_item_counts(inv_map: dict) -> dict[str, int]:
    """Sum total stack counts per item ID from a slot-list snapshot map."""
    totals: dict[str, int] = {}
    if not isinstance(inv_map, dict):
        return totals
    for item_id, entries in inv_map.items():
        if not isinstance(entries, list):
            continue
        count = 0
        for entry in entries:
            if isinstance(entry, dict):
                try:
                    count += int(entry.get("count", 1))
                except (TypeError, ValueError):
                    count += 1
        totals[str(item_id)] = count
    return totals


def audit_result_row(
    row: dict,
    source_label: str,
    passed_cases: set[str],
    failures: list[str],
    indeterminate: list[str],
) -> None:
    name = str(row.get("name", "<unnamed>"))
    row_type = row.get("type")
    if row_type == "error":
        failures.append(f"{source_label} [{name}]: error row -> {row.get('message', row)}")
        return

    row_ok = True
    if "died" in row and row.get("died") is not True:
        indeterminate.append(f"{source_label} [{name}]: lifecycle not reached (died={row.get('died')!r})")
        row_ok = False
    if "respawned" in row and row.get("respawned") is not True:
        indeterminate.append(
            f"{source_label} [{name}]: lifecycle not reached (respawned={row.get('respawned')!r})"
        )
        row_ok = False

    if isinstance(row.get("before"), dict) and isinstance(row.get("after"), dict):
        before_counts = total_item_counts(row["before"])
        after_counts = total_item_counts(row["after"])
        for item_id, after_n in sorted(after_counts.items()):
            before_n = before_counts.get(item_id, 0)
            if after_n > before_n:
                failures.append(
                    f"{source_label} [{name}]: duplication invariant violated for {item_id} "
                    f"({before_n} -> {after_n})"
                )
                row_ok = False

    for flag in RESULT_FLAGS:
        if flag in row and row.get(flag) is not True:
            failures.append(f"{source_label} [{name}]: {flag}={row.get(flag)!r}")
            row_ok = False

    if "status" in row and str(row["status"]).upper() != "PASS":
        detail = row.get("detail")
        message = f"{source_label} [{name}]: status={row['status']!r}"
        failures.append(f"{message} ({detail})" if detail else message)
        row_ok = False

    has_verdict = "status" in row or any(flag in row for flag in RESULT_FLAGS)
    has_lifecycle_evidence = "died" in row and "respawned" in row
    if not has_verdict and not has_lifecycle_evidence:
        indeterminate.append(f"{source_label} [{name}]: no explicit verdict or death/respawn evidence")
        row_ok = False

    if row_ok:
        passed_cases.add(name)


def audit_log(
    log_path: Path,
    allow_patterns: list[re.Pattern[str]],
    check_inline_results: bool,
    passed_cases: set[str],
    failures: list[str],
    indeterminate: list[str],
) -> int:
    hits = 0
    with log_path.open("r", encoding="utf-8", errors="replace") as handle:
        for line_no, raw_line in enumerate(handle, start=1):
            line = raw_line.rstrip("\r\n")
            if any(pat.search(line) for pat in allow_patterns):
                continue
            for label, pat in FATAL_LOG_PATTERNS:
                if pat.search(line):
                    snippet = line[:200] + ("..." if len(line) > 200 else "")
                    failures.append(f"LOG {log_path.name}:{line_no} [{label}]: {snippet}")
                    hits += 1
                    break

            if check_inline_results:
                m = INLINE_COD_MOBAI_RE.search(line)
                if m:
                    try:
                        obj = json.loads(m.group(1))
                    except json.JSONDecodeError:
                        failures.append(f"LOG {log_path.name}:{line_no}: malformed [COD_MOBAI] JSON")
                        hits += 1
                        continue
                    if obj.get("type") in ("result", "error"):
                        audit_result_row(
                            obj,
                            f"{log_path.name}:{line_no}",
                            passed_cases,
                            failures,
                            indeterminate,
                        )
    return hits


def audit_results(
    results_path: Path,
    passed_cases: set[str],
    failures: list[str],
    indeterminate: list[str],
) -> int:
    try:
        data = json.loads(results_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        failures.append(f"RESULTS {results_path.name}: invalid JSON ({exc})")
        return 0

    case_count = 0
    if isinstance(data, dict):
        if "summary" in data and str(data["summary"]).lower() != "finished":
            indeterminate.append(f"RESULTS {results_path.name}: summary={data['summary']!r} (expected 'finished')")
        cases = data.get("results")
        if isinstance(cases, dict):
            case_count = len(cases)
            if case_count == 0:
                failures.append(f"RESULTS {results_path.name}: empty results (0 cases executed)")
            for case_id, info in cases.items():
                if not isinstance(info, dict):
                    failures.append(f"RESULTS {results_path.name} [{case_id}]: malformed case payload")
                    continue
                status = str(info.get("status", "")).upper()
                if status in ("SKIP", "UNVERIFIED", "INDETERMINATE"):
                    indeterminate.append(f"RESULTS {results_path.name} [{case_id}]: status={status}")
                else:
                    audit_result_row(
                        {**info, "name": case_id},
                        f"RESULTS {results_path.name}",
                        passed_cases,
                        failures,
                        indeterminate,
                    )
        elif len(data) == 0:
            failures.append(f"RESULTS {results_path.name}: empty JSON object (0 cases executed)")
        else:
            audit_result_row(data, results_path.name, passed_cases, failures, indeterminate)
            case_count = 1
    elif isinstance(data, list):
        case_count = len(data)
        if case_count == 0:
            failures.append(f"RESULTS {results_path.name}: empty results list (0 cases executed)")
        for idx, row in enumerate(data):
            if not isinstance(row, dict):
                failures.append(f"RESULTS {results_path.name} [#{idx}]: non-object row")
                continue
            audit_result_row(row, f"{results_path.name}#{idx}", passed_cases, failures, indeterminate)
    else:
        failures.append(f"RESULTS {results_path.name}: unsupported JSON root type {type(data).__name__}")
    return case_count


def audit_trace(
    trace_path: Path,
    passed_cases: set[str],
    failures: list[str],
    indeterminate: list[str],
) -> int:
    rows = 0
    result_rows = 0
    saw_complete = False
    with trace_path.open("r", encoding="utf-8", errors="replace") as handle:
        for line_no, raw_line in enumerate(handle, start=1):
            stripped = raw_line.strip()
            if not stripped:
                continue
            try:
                obj = json.loads(stripped)
            except json.JSONDecodeError as exc:
                failures.append(f"TRACE {trace_path.name}:{line_no}: invalid JSONL ({exc})")
                continue
            rows += 1
            if not isinstance(obj, dict):
                continue
            rtype = obj.get("type")
            if rtype == "error":
                failures.append(f"TRACE {trace_path.name}:{line_no}: error row -> {obj.get('message', obj)}")
            elif rtype == "complete":
                saw_complete = True
            elif rtype == "result":
                result_rows += 1
                audit_result_row(obj, f"{trace_path.name}:{line_no}", passed_cases, failures, indeterminate)
    if rows == 0:
        failures.append(f"TRACE {trace_path.name}: empty trace file (0 events recorded)")
    else:
        if not saw_complete:
            indeterminate.append(f"TRACE {trace_path.name}: missing terminal 'complete' marker")
        if result_rows == 0:
            indeterminate.append(f"TRACE {trace_path.name}: no case results recorded")
    return rows


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit Minecraft test logs, JSON results, and JSONL traces.")
    parser.add_argument("--log", type=Path, default=None, help="Path to latest.log or stdout log")
    parser.add_argument("--results", type=Path, default=None, help="Path to pg-results.json / client-results.json")
    parser.add_argument("--trace", type=Path, default=None, help="Path to JSONL trace file")
    parser.add_argument("--require-cases", default="", help="Comma-separated case IDs that must exist and PASS")
    parser.add_argument(
        "--allow-pattern",
        action="append",
        default=[],
        help="Optional extra regex to ignore known harmless log lines (repeatable)",
    )
    parser.add_argument("--json", action="store_true", help="Output JSON verdict report")
    args = parser.parse_args()

    if args.log is None and args.results is None and args.trace is None:
        print("[ERROR] Provide at least one of --log, --results, or --trace.", file=sys.stderr)
        return 2

    for label, p in (("--log", args.log), ("--results", args.results), ("--trace", args.trace)):
        if p is not None and not p.is_file():
            print(f"[ERROR] {label} file not found: {p}", file=sys.stderr)
            return 2

    try:
        allow_patterns = list(BUILTIN_ALLOW_PATTERNS) + [re.compile(rx) for rx in args.allow_pattern]
    except re.error as exc:
        print(f"[ERROR] Invalid --allow-pattern regex: {exc}", file=sys.stderr)
        return 2

    passed_cases: set[str] = set()
    failures: list[str] = []
    indeterminate: list[str] = []
    stats: dict[str, int] = {}

    if args.results is not None:
        stats["result_cases"] = audit_results(args.results, passed_cases, failures, indeterminate)
    if args.trace is not None:
        stats["trace_rows"] = audit_trace(args.trace, passed_cases, failures, indeterminate)
    if args.log is not None:
        stats["log_hits"] = audit_log(
            args.log,
            allow_patterns,
            check_inline_results=(args.results is None and args.trace is None),
            passed_cases=passed_cases,
            failures=failures,
            indeterminate=indeterminate,
        )

    required = [c.strip() for c in args.require_cases.split(",") if c.strip()]
    log_only = args.results is None and args.trace is None and not required
    for req_id in required:
        if req_id not in passed_cases:
            failures.append(f"REQUIRED case missing or did not PASS: {req_id}")

    if failures:
        verdict = "FAIL"
        exit_code = 1
    elif indeterminate:
        verdict = "INDETERMINATE"
        exit_code = 1
    else:
        verdict = "PASS"
        exit_code = 0

    payload = {
        "verdict": verdict,
        "scope": "log-only" if log_only else "case-evidence",
        "stats": stats,
        "passed_cases": sorted(passed_cases),
        "failures": failures,
        "indeterminate": indeterminate,
    }
    if args.json:
        print(json.dumps(payload, indent=2, ensure_ascii=False))
    else:
        print(f"=== Test Evidence Audit: {verdict} ===")
        print(f"  Scope: {payload['scope']}")
        print(f"  Passed cases ({len(passed_cases)}): {', '.join(sorted(passed_cases)) or '(none)'}")
        for msg in failures:
            print(f"[FAIL]          {msg}")
        for msg in indeterminate:
            print(f"[INDETERMINATE] {msg}")
        if verdict == "PASS" and log_only:
            print("[PASS]          Log scan completed. Provide case evidence and --require-cases to verify behavior.")
        elif verdict == "PASS":
            print("[PASS]          Zero hidden exceptions, zero duplication, all required checks satisfied.")
    return exit_code


if __name__ == "__main__":
    sys.exit(main())
