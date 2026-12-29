"""Run Easy NPC pathing scenarios against the installed Forge modpack."""

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
from datetime import datetime
from pathlib import Path

from run_e2e import JAVA_EXE
from run_pack_tests import HERE, MC, pick_ports, run_logged


JAR = 'combat_ai_mod-1.0.0.jar'
EVENT = re.compile(r'\[SQUAD_PATH_TEST\] (.*)')


def stop_server(proc):
    if proc.poll() is not None:
        return
    try:
        proc.stdin.write(b'stop\n')
        proc.stdin.flush()
    except OSError:
        pass
    try:
        proc.wait(timeout=30)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()


def collect(proc, log, report):
    results = []
    deadline = time.monotonic() + 750
    with log.open(encoding='utf-8', errors='replace') as stdout, (
        report / 'trace.jsonl'
    ).open('w', encoding='utf-8') as trace:
        while time.monotonic() < deadline:
            line = stdout.readline()
            if not line:
                if proc.poll() is not None:
                    raise RuntimeError(f'Forge exited early ({proc.returncode})')
                time.sleep(0.2)
                continue
            match = EVENT.search(line)
            if not match:
                if 'Loaded script server_scripts:__squad_pathing_test.js' in line:
                    print('Forge loaded the pathing scenarios.', flush=True)
                if 'Failed to start the minecraft server' in line:
                    raise RuntimeError('Forge startup failed. See forge-stdout.log.')
                continue
            event = json.loads(match[1])
            print(json.dumps(event, ensure_ascii=False), file=trace, flush=True)
            if event['type'] == 'error':
                raise RuntimeError(event['message'])
            if event['type'] == 'result':
                results.append(event)
                print(event['run'], ', '.join(
                    f"{check['name']}={check['status']}" for check in event['checks']
                ), flush=True)
                if 'message' in event:
                    print(event['message'], flush=True)
            if event['type'] == 'complete':
                if len(results) != event['runs']:
                    raise RuntimeError(f'Expected {event["runs"]} runs, captured {len(results)}')
                return results
    raise TimeoutError('Timed out waiting for the scenario suite')


def run(report, java, repetitions, cases):
    installed = HERE / 'server'
    args = Path('libraries/net/minecraftforge/forge/1.20.1-47.4.10/win_args.txt')
    game_port, _ = pick_ports()
    with tempfile.TemporaryDirectory(prefix='forge-', dir=report) as temp:
        server = Path(temp)
        env = {
            **os.environ,
            'NEWGAME_TEST_SERVER': str(server),
            'NEWGAME_TEST_GAME_PORT': str(game_port),
        }
        print('Preparing a disposable Forge server...', flush=True)
        shutil.copytree(installed / 'libraries', server / 'libraries')
        if run_logged([sys.executable, '-B', str(HERE / 'sync_server.py')],
                      report / 'forge-sync.log', env=env):
            raise RuntimeError('Pack sync failed. See forge-sync.log.')
        deployed = [(root / 'mods' / JAR).read_bytes() for root in (server, MC, installed)]
        if deployed[0] != deployed[1] or deployed[0] != deployed[2]:
            raise RuntimeError(f'{JAR} differs between the instance and the test servers')
        digest = hashlib.sha256(deployed[0]).hexdigest()
        (report / 'jar-sha256.txt').write_text(f'{digest}  {JAR}\n', encoding='utf-8')
        case_source = (HERE / 'squad_pathing_cases.js').read_text(encoding='utf-8')
        script = server / 'kubejs/server_scripts/__squad_pathing_test.js'
        case_source = case_source.replace('const repetitions = 2;', f'const repetitions = {repetitions};')
        case_source = case_source.replace('const selectedCases = [];', f'const selectedCases = {json.dumps(cases)};')
        script.write_text(case_source, encoding='utf-8')
        with (server / 'server.properties').open('a', encoding='ascii') as props:
            # Vanilla removes Easy NPC entities when the shared server preset disables NPCs.
            props.write('level-seed=37219\nenable-rcon=false\nspawn-npcs=true\n')
        latest = server / 'logs/latest.log'
        stdout_path = report / 'forge-stdout.log'
        with stdout_path.open('wb') as stdout:
            proc = subprocess.Popen([java, '@user_jvm_args.txt', f'@{args}', 'nogui'],
                                    cwd=server, stdin=subprocess.PIPE, stdout=stdout,
                                    stderr=subprocess.STDOUT)
            try:
                return collect(proc, stdout_path, report)
            finally:
                stop_server(proc)
                proc.stdin.close()
                if latest.is_file():
                    shutil.copy2(latest, report / 'forge-latest.log')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--java', default=JAVA_EXE)
    parser.add_argument('--repeat', type=int, choices=range(1, 5), default=2)
    parser.add_argument('--case', action='append', default=[], help='Run one scenario ID. Repeat to select more.')
    args = parser.parse_args()
    java = str(Path(shutil.which(args.java) or args.java).resolve())
    report = HERE / 'reports' / datetime.now().strftime('squad-pathing-%Y%m%d-%H%M%S-%f')
    report.mkdir(parents=True)
    print(f'Report: {report}', flush=True)
    results = run(report, java, args.repeat, args.case)
    (report / 'results.json').write_text(json.dumps(results, indent=2) + '\n', encoding='utf-8')
    checks = [check for result in results for check in result['checks']]
    counts = {status: sum(check['status'] == status for check in checks)
              for status in ('PASS', 'FAIL', 'OBSERVED', 'ERROR')}
    print(f'{len(results)} runs, {counts}', flush=True)
    return int(counts['FAIL'] > 0 or counts['ERROR'] > 0)


if __name__ == '__main__':
    sys.exit(main())
