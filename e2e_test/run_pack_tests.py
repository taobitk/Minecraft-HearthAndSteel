"""One entry point for newGame's static, Forge, Gradle and guided client tests."""

import argparse
import gzip
import json
import os
import re
import secrets
import shutil
import socket
import subprocess
import sys
import tempfile
import traceback
from datetime import datetime
from pathlib import Path

from pack_checks import check_pack
from run_e2e import JAVA_EXE, WIN_ARGS


HERE = Path(__file__).resolve().parent
MC = HERE.parent / "minecraft"


def run_logged(command, log, *, env=None, cwd=HERE):
    with log.open("w", encoding="utf-8") as output:
        return subprocess.run(command, cwd=cwd, env=env, stdout=output,
                              stderr=subprocess.STDOUT, check=False).returncode


def pick_ports():
    with socket.socket() as game, socket.socket() as rcon:
        game.bind(("127.0.0.1", 0))
        rcon.bind(("127.0.0.1", 0))
        return game.getsockname()[1], rcon.getsockname()[1]


def run_headless(report_dir, java, report):
    java = shutil.which(java) or java
    forge_args = Path(WIN_ARGS)
    if not Path(java).is_file() or not forge_args.is_file():
        report("FORGE-E2E", False, f"Need Java and local Forge libraries; checked {java} and {forge_args}")
        return
    game_port, rcon_port = pick_ports()
    with tempfile.TemporaryDirectory(prefix="forge-", dir=report_dir) as temp:
        server = Path(temp) / "server"
        env = {
            **os.environ,
            "PYTHONIOENCODING": "utf-8",
            "NEWGAME_TEST_SERVER": str(server),
            "NEWGAME_TEST_JAVA": str(Path(java).resolve()),
            "NEWGAME_TEST_GAME_PORT": str(game_port),
            "NEWGAME_TEST_RCON_PORT": str(rcon_port),
            "NEWGAME_TEST_RCON_PASSWORD": secrets.token_hex(16),
        }
        print("Preparing a disposable Forge server and world...", flush=True)
        shutil.copytree(HERE / "server" / "libraries", server / "libraries")
        sync = run_logged([sys.executable, "-B", str(HERE / "sync_server.py")],
                          report_dir / "forge-sync.log", env=env)
        if sync:
            report("FORGE-E2E", False, f"Sync exited {sync}; see forge-sync.log")
            return
        print("Running Forge E2E. Progress is written to forge-runner.log.", flush=True)
        try:
            code = run_logged([sys.executable, "-u", "-B", str(HERE / "run_e2e.py")],
                              report_dir / "forge-runner.log", env=env)
        finally:
            for source, name in (
                (server.parent / "last_report.txt", "forge-cases.txt"),
                (server / "logs" / "latest.log", "forge-latest.log"),
                (server / "e2e_stdout.log", "forge-stdout.log"),
            ):
                if source.is_file():
                    shutil.copy2(source, report_dir / name)
        cases = report_dir / "forge-cases.txt"
        summary = cases.read_text(encoding="utf-8").splitlines()[-1] if cases.exists() else "No case report"
        report("FORGE-E2E", code == 0 and cases.exists(),
               f"{summary}; exit {code}; see forge-cases.txt or forge-runner.log")


def run_java(projects, java, report_dir, report):
    java_path = Path(shutil.which(java) or java).resolve()
    if not java_path.is_file():
        report("JAVA", False, f"Java executable missing: {java_path}")
        return
    env = {**os.environ, "JAVA_HOME": str(java_path.parent.parent)}
    for index, project in enumerate(projects, 1):
        project = project.resolve()
        wrapper = project / "gradlew.bat"
        log = report_dir / f"java-{index}.log"
        if not wrapper.is_file():
            report(f"JAVA-{index}", False, f"No Gradle wrapper: {wrapper}")
            continue
        # Use a fixed command in the project cwd so user paths are not parsed by cmd.exe.
        code = run_logged(["cmd.exe", "/d", "/c", "gradlew.bat", "--no-daemon", "test", "build"],
                          log, cwd=project, env=env)
        tests = sorted((project / "build" / "test-results" / "test").glob("TEST-*.xml")) if code == 0 else []
        if tests:
            destination = report_dir / f"java-{index}-results"
            destination.mkdir()
            for result in tests:
                shutil.copy2(result, destination / result.name)
        report(f"JAVA-{index}", code == 0,
               f"{project.name}: exit {code}; {len(tests)} test result file(s); see {log.name}")
        shield_test = project / "src/test/java/com/taobitk/shield/ShieldLogicTest.java"
        if code == 0 and shield_test.is_file():
            # This project's existing shield tests use a plain Java main entry point.
            classpath = os.pathsep.join(str(project / "build/classes/java" / part) for part in ("test", "main"))
            shield_log = report_dir / f"java-{index}-shield.log"
            test_code = run_logged([str(java_path), "-cp", classpath, "com.taobitk.shield.ShieldLogicTest"],
                                   shield_log, cwd=project, env=env)
            report(f"JAVA-{index}-SHIELD", test_code == 0, f"Standalone shield cases; see {shield_log.name}")


def run_client(report_dir, report):
    log_path = MC / "logs" / "latest.log"
    previous = log_path.read_bytes()[:256] if log_path.exists() else b""
    print("\nOpen this PrismLauncher instance and wait at the main menu. "
          "Use a disposable world for the cases below. Close an existing client before starting a new one.")
    if input("Press Enter when the main menu opens, or type 'skip': ").strip().lower() == "skip":
        report("CLIENT-BOOT", None, "Client boot skipped")
        report("CLIENT-GAMEPLAY", None, "No fresh client session")
        return
    content = log_path.read_bytes() if log_path.is_file() else b""
    if not content or content[:256] == previous:
        report("CLIENT-BOOT", False, "No fresh latest.log was found")
        report("CLIENT-GAMEPLAY", None, "No fresh client session")
        return
    text = content.decode("utf-8", errors="replace")
    ready = "Sound engine started" in text and bool(re.search(
        r"Client resource reload complete!|Created: \d+x\d+.*atlas", text, re.I))
    fatal = re.findall(r"^.*(?:\[FATAL\]|MixinApplyError|Critical injection failure|\[ERROR\].*\[KubeJS).*?$",
                       text, re.M)
    report("CLIENT-BOOT", ready and not fatal,
           f"Resource and sound markers: {ready}; fatal/mixin lines: {len(fatal)}")
    for case in json.loads((HERE / "client_cases.json").read_text(encoding="utf-8")):
        print(f"\n{case['id']} {case['name']}\n{case['steps']}\nExpected: {case['expected']}")
        while (answer := input("[p]ass / [f]ail / [s]kip / [q]uit: ").strip().lower()) not in {"p", "f", "s", "q"}:
            pass
        if answer == "q":
            report("CLIENT-REMAINING", None, f"Stopped before {case['id']}")
            break
        note = input("Actual result / evidence: ").strip() if answer == "f" else ""
        report(case["id"], {"p": True, "f": False, "s": None}[answer], note or case["name"])

    final = log_path.read_bytes() if log_path.is_file() else b""
    original = final
    if not final.startswith(content):
        original = b""
        archives = sorted(log_path.parent.glob("*.log.gz"), key=lambda path: path.stat().st_mtime, reverse=True)
        for archive in archives[:5]:
            if archive.name.startswith("debug-"):
                continue
            with gzip.open(archive, "rb") as archived:
                candidate = archived.read()
            if candidate.startswith(content):
                original = candidate
                (report_dir / "client-before-restart.log").write_bytes(candidate)
                break
    (report_dir / "client-latest.log").write_bytes(final)
    if not original:
        report("CLIENT-RUNTIME-LOG", False, "Original session or its archived log could not be matched")
        return
    runtime = original[len(content):]
    if original is not final:
        runtime += b"\n" + final
    errors = [
        line for line in runtime.decode("utf-8", errors="replace").splitlines()
        if re.search(r"\[FATAL\]|MixinApplyError|OpenGL.*error|\[ERROR\].*\[KubeJS|Cannot convert NaN", line, re.I)
    ]
    report("CLIENT-RUNTIME-LOG", not errors,
           f"{len(errors)} runtime error line(s); see client-latest.log" + (f"; first: {errors[0]}" if errors else ""))


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    sys.stderr.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--headless", action="store_true", help="also run the Forge server cases")
    parser.add_argument("--client", action="store_true", help="also guide live client cases and collect logs")
    parser.add_argument("--java-project", action="append", type=Path, default=[],
                        help="also run Gradle test/build for this installed mod's source directory; repeatable")
    parser.add_argument("--java", default=JAVA_EXE, help="Java executable used by Forge or Gradle")
    args = parser.parse_args()
    report_dir = HERE / "reports" / datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    report_dir.mkdir(parents=True)
    results = []

    def report(case, passed, detail):
        status = {True: "PASS", False: "FAIL", None: "SKIP"}[passed]
        results.append((status, case, detail))
        print(f"[{status}] {case}: {detail}", flush=True)
        (report_dir / "summary.txt").write_text(
            "\n".join(f"[{status}] {case}: {detail}" for status, case, detail in results) + "\n",
            encoding="utf-8",
        )

    print(f"Report directory: {report_dir}", flush=True)
    stages = [
        ("STATIC", True, lambda: check_pack(MC, report)),
        ("JAVA", bool(args.java_project), lambda: run_java(args.java_project, args.java, report_dir, report)),
        ("FORGE", args.headless, lambda: run_headless(report_dir, args.java, report)),
        ("CLIENT", args.client, lambda: run_client(report_dir, report)),
    ]
    for name, enabled, run in stages:
        if not enabled:
            report(name, None, "Not selected")
            continue
        try:
            run()
        except (OSError, ValueError, RuntimeError, KeyError, EOFError):
            (report_dir / f"{name.lower()}-exception.log").write_text(traceback.format_exc(), encoding="utf-8")
            report(name, False, f"Stage interrupted; see {name.lower()}-exception.log")
    return int(any(status == "FAIL" for status, _, _ in results))


if __name__ == "__main__":
    sys.exit(main())
