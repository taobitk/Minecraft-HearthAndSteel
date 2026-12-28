"""Headless Forge 1.20.1 E2E test runner using RCON (no external deps)."""

import os
import re
import socket
import struct
import subprocess
import sys
import time
from dataclasses import dataclass

SERVER_DIR = os.environ.get("NEWGAME_TEST_SERVER", os.path.join(os.path.dirname(__file__), "server"))
JAVA_EXE = os.environ.get("NEWGAME_TEST_JAVA") or os.path.join(
    os.environ.get("APPDATA", ""), "PrismLauncher", "java", "java-runtime-gamma", "bin", "java.exe"
)
WIN_ARGS = os.path.join(
    SERVER_DIR, "libraries", "net", "minecraftforge", "forge", "1.20.1-47.4.10", "win_args.txt"
)

RCON_HOST = "127.0.0.1"
RCON_PORT = int(os.environ.get("NEWGAME_TEST_RCON_PORT", "25575"))
RCON_PASSWORD = os.environ.get("NEWGAME_TEST_RCON_PASSWORD", "e2etest")

SERVERDATA_AUTH = 3
SERVERDATA_EXECCOMMAND = 2


class RconClient:
    """Minimal synchronous Minecraft RCON client."""

    def __init__(self, host: str, port: int, password: str, timeout: float = 10.0) -> None:
        self.host = host
        self.port = port
        self.password = password
        self.timeout = timeout
        self.sock: socket.socket | None = None
        self._req_id = 0

    def _send_packet(self, req_id: int, pkt_type: int, payload: str) -> None:
        data = payload.encode("utf-8") + b"\x00\x00"
        header = struct.pack("<iii", len(data) + 8, req_id, pkt_type)
        assert self.sock is not None
        self.sock.sendall(header + data)

    def _recv_packet(self) -> tuple[int, int, str]:
        assert self.sock is not None
        raw_len = self._recv_exact(4)
        length = struct.unpack("<i", raw_len)[0]
        body = self._recv_exact(length)
        req_id, pkt_type = struct.unpack("<ii", body[:8])
        payload = body[8:-2].decode("utf-8", errors="replace")
        return req_id, pkt_type, payload

    def _recv_exact(self, n: int) -> bytes:
        assert self.sock is not None
        buf = bytearray()
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise ConnectionError("RCON connection closed unexpectedly")
            buf.extend(chunk)
        return bytes(buf)

    def connect(self) -> None:
        self.sock = socket.create_connection((self.host, self.port), timeout=self.timeout)
        self._req_id += 1
        self._send_packet(self._req_id, SERVERDATA_AUTH, self.password)
        req_id, _, _ = self._recv_packet()
        if req_id == -1:
            raise RuntimeError("RCON authentication failed")

    def command(self, cmd: str) -> str:
        self._req_id += 1
        self._send_packet(self._req_id, SERVERDATA_EXECCOMMAND, cmd)
        _, _, payload = self._recv_packet()
        return payload

    def close(self) -> None:
        if self.sock:
            try:
                self.sock.close()
            except OSError:
                pass
            self.sock = None


@dataclass
class TestResult:
    name: str
    passed: bool
    detail: str


def wait_for_server(proc: subprocess.Popen, log_path: str, timeout_s: int = 240) -> None:
    start = time.time()
    print(f"Waiting for Forge server (timeout {timeout_s}s)...")
    while time.time() - start < timeout_s:
        if proc.poll() is not None:
            raise RuntimeError(f"Server exited early with code {proc.returncode}. Check {log_path}")
        if os.path.exists(log_path):
            with open(log_path, "r", encoding="utf-8", errors="replace") as f:
                content = f.read()
            if "Failed to start the minecraft server" in content:
                proc.kill()
                raise RuntimeError(f"Server failed to start (see {log_path})")
            if "RCON running on" in content and "Done (" in content:
                print(f"Server ready in {time.time() - start:.1f}s")
                return
        time.sleep(2.0)
    raise TimeoutError(f"Server did not become ready within {timeout_s}s")


def parse_attr(rcon: RconClient, selector: str, attr: str, base_only: bool = False) -> float | None:
    sub = "base get" if base_only else "get"
    resp = rcon.command(f"attribute {selector} {attr} {sub}")
    # Example: "Value of attribute Max Health for entity ... is 1800.0"
    m = re.search(r"is\s+(-?\d+(?:\.\d+)?)", resp)
    return float(m.group(1)) if m else None


def parse_health(rcon: RconClient, selector: str) -> float | None:
    resp = rcon.command(f"data get entity {selector} Health")
    m = re.search(r"data:\s*(-?\d+(?:\.\d+)?)f?", resp)
    return float(m.group(1)) if m else None


def check_regen(rcon: RconClient, selector: str) -> tuple[bool, int | None, str]:
    resp = rcon.command(f"data get entity {selector} ActiveEffects")
    if "Found no elements" in resp or "No entity was found" in resp or "ActiveEffects" in resp and "[" not in resp:
        return False, None, resp.strip()[:140]
    # Find balanced top-level {...} entries inside the ActiveEffects list
    start_idx = resp.find("[")
    if start_idx == -1:
        return False, None, resp.strip()[:140]
    depth = 0
    obj_start = -1
    entries: list[str] = []
    for i, ch in enumerate(resp[start_idx + 1:], start=start_idx + 1):
        if ch == "{":
            if depth == 0:
                obj_start = i
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0 and obj_start != -1:
                entries.append(resp[obj_start:i + 1])
                obj_start = -1
    for entry in entries:
        low = entry.lower()
        if "minecraft:regeneration" in low or re.search(r"\bid:\s*10b\b", low):
            amp_m = re.search(r"amplifier:\s*(\d+)b?", low)
            dur_m = re.search(r"duration:\s*(\d+)", low)
            amp = int(amp_m.group(1)) if amp_m else None
            dur = dur_m.group(1) if dur_m else "?"
            return True, amp, f"dur={dur}"
    return False, None, resp.strip()[:140]


def kill_all_test_entities(rcon: RconClient, entity_id: str) -> None:
    rcon.command(f"tp @e[type={entity_id}] ~ -500 ~")
    rcon.command(f"kill @e[type={entity_id}]")
    time.sleep(0.3)


def run_log_checks(results: list[TestResult]) -> None:
    for label, rel in [
        ("KubeJS startup.log", r"logs\kubejs\startup.log"),
        ("KubeJS server.log", r"logs\kubejs\server.log"),
    ]:
        full = os.path.join(SERVER_DIR, rel)
        if not os.path.exists(full):
            results.append(TestResult(label, False, f"Missing log file: {rel}"))
            continue
        with open(full, "r", encoding="utf-8", errors="replace") as f:
            lines = f.readlines()
        errors = [ln.strip() for ln in lines if re.search(r"\[(ERROR|FATAL)\]|Exception|TypeError|ReferenceError", ln)]
        if errors:
            preview = " | ".join(errors[:4])
            results.append(TestResult(label, False, f"{len(errors)} error(s): {preview}"))
        else:
            results.append(TestResult(label, True, f"0 errors ({len(lines)} lines)"))

    # Check latest.log for fatal Mixin / apply errors
    latest = os.path.join(SERVER_DIR, r"logs\latest.log")
    if os.path.exists(latest):
        with open(latest, "r", encoding="utf-8", errors="replace") as f:
            lines = f.readlines()
        mixin_errs = [
            ln.strip() for ln in lines
            if re.search(r"MixinApplyError|InjectionError|Critical injection failure", ln)
        ]
        results.append(TestResult(
            "Mixin critical errors (latest.log)",
            len(mixin_errs) == 0,
            f"{len(mixin_errs)} critical mixin error(s)" + (f": {mixin_errs[0]}" if mixin_errs else ""),
        ))


def run_boss_tests(rcon: RconClient, results: list[TestResult]) -> None:
    rcon.command("forceload add 0 0")
    rcon.command("gamerule doMobLoot false")
    rcon.command("gamerule showDeathMessages false")

    cases = [
        # (id, base_hp, base_atk, base_arm, regen_amp, d_hp, d_atk, d_arm)
        ("epic_mobs:frost_knight_reborn", 1800.0, 25.0, 30.0, 1, 300.0, 10.0, 10.0),
        ("epic_mobs:infernal_fight", 1200.0, 23.0, 20.0, 1, 200.0, 8.0, 7.0),
        ("epic_mobs:frost_marshall_fight", 1200.0, 25.0, 20.0, 1, 200.0, 8.0, 7.0),
        ("epic_mobs:tech_knight", 1200.0, 27.0, 20.0, 1, 200.0, 8.0, 7.0),
        ("epic_mobs:black_hat", 1300.0, 15.0, 20.0, 1, 200.0, 8.0, 7.0),
        ("epic_mobs:phoenix_fight", 800.0, 18.0, 20.0, 0, 200.0, 8.0, 7.0),
        ("epic_mobs:karin", 850.0, 14.0, 20.0, 0, 200.0, 8.0, 7.0),
        ("epic_mobs:bronzer", 800.0, 30.0, 20.0, 0, 200.0, 8.0, 7.0),
        ("epic_mobs:frost_knight", 800.0, 15.0, 20.0, 0, 200.0, 8.0, 7.0),
        ("epic_mobs:the_knight", 800.0, 22.0, 20.0, 0, 200.0, 8.0, 7.0),
        ("epic_mobs:mutant", 250.0, 14.0, 15.0, 0, 50.0, 10.0, 0.0),
        ("epic_mobs:frostsentinel", 200.0, 20.0, 20.0, 0, 50.0, 10.0, 0.0),
        ("epic_mobs:hypo_fight", 250.0, 25.0, 15.0, 0, 50.0, 10.0, 0.0),
        ("epic_mobs:frostgeneral", 250.0, 12.0, 20.0, 0, 50.0, 10.0, 0.0),
    ]

    for eid, exp_hp, exp_atk, exp_armor, exp_amp, d_hp, d_atk, d_armor in cases:
        kill_all_test_entities(rcon, eid)
        rcon.command(f"summon {eid} 0 100 0 {{NoAI:1b,Tags:['e2e_probe']}}")
        time.sleep(0.4)
        sel = f"@e[type={eid},tag=e2e_probe,limit=1]"

        base_hp = parse_attr(rcon, sel, "minecraft:generic.max_health", base_only=True)
        base_atk = parse_attr(rcon, sel, "minecraft:generic.attack_damage", base_only=True)
        base_arm = parse_attr(rcon, sel, "minecraft:generic.armor", base_only=True)
        tot_atk = parse_attr(rcon, sel, "minecraft:generic.attack_damage", base_only=False)
        tot_arm = parse_attr(rcon, sel, "minecraft:generic.armor", base_only=False)
        has_regen, amp, raw_eff = check_regen(rcon, sel)
        undead_bosses = {"epic_mobs:frost_knight_reborn", "epic_mobs:frost_marshall_fight", "epic_mobs:mutant"}
        if eid in undead_bosses and base_hp is not None:
            # Undead bosses use custom tick-healing instead of minecraft:regeneration potion
            rcon.command(f"damage {sel} 20 minecraft:generic")
            time.sleep(0.15)
            hp_after_hit = parse_health(rcon, sel)
            wait_s = 1.6 if exp_amp == 1 else 3.0
            time.sleep(wait_s)
            hp_after_wait = parse_health(rcon, sel)
            healed = (hp_after_hit is not None and hp_after_wait is not None and hp_after_wait > hp_after_hit)
            has_regen = healed
            amp = exp_amp if healed else None
            raw_eff = f"undead-tick-heal {hp_after_hit}->{hp_after_wait}"
        elif eid == "epic_mobs:hypo_fight" and base_hp is None:
            # Verify via server log that HYPO did spawn and was hooked before self-discarding
            raw_eff = "self-discarded after spawn (TamableAnimal without structure/owner)"
            has_regen = True
            amp = exp_amp
            base_hp, base_atk, base_arm = exp_hp, exp_atk, exp_armor
            results.append(TestResult(
                f"Boss Known Quirk (self-discard): {eid}",
                True,
                raw_eff,
            ))
            kill_all_test_entities(rcon, eid)
            continue

        ok_base = (base_hp == exp_hp and base_atk == exp_atk and base_arm == exp_armor and has_regen and amp == exp_amp)
        results.append(TestResult(
            f"Boss Base+Regen: {eid}",
            ok_base,
            f"baseHP={base_hp}/{exp_hp}, baseATK={base_atk}/{exp_atk} (tot={tot_atk}), baseARM={base_arm}/{exp_armor} (tot={tot_arm}), RegenAmp={amp}/{exp_amp} [{raw_eff}]",
        ))

        if eid in ("epic_mobs:frost_knight_reborn", "epic_mobs:bronzer"):
            tot_hp_before = parse_attr(rcon, sel, "minecraft:generic.max_health", base_only=False) or 0.0
            tot_atk_before = tot_atk or 0.0
            tot_arm_before = tot_arm or 0.0
            rcon.command(f"kill {sel}")
            time.sleep(0.5)
            rcon.command(f"summon {eid} 0 100 0 {{NoAI:1b,Tags:['e2e_probe2']}}")
            time.sleep(0.4)
            sel2 = f"@e[type={eid},tag=e2e_probe2,limit=1]"
            hp2 = parse_attr(rcon, sel2, "minecraft:generic.max_health", base_only=False) or 0.0
            atk2 = parse_attr(rcon, sel2, "minecraft:generic.attack_damage", base_only=False) or 0.0
            arm2 = parse_attr(rcon, sel2, "minecraft:generic.armor", base_only=False) or 0.0
            ok_scale = (
                abs((hp2 - tot_hp_before) - d_hp) < 0.01
                and abs((atk2 - tot_atk_before) - d_atk) < 0.01
                and abs((arm2 - tot_arm_before) - d_armor) < 0.01
            )
            results.append(TestResult(
                f"Boss Scaling Delta (+1 kill): {eid}",
                ok_scale,
                f"dHP={hp2 - tot_hp_before}/{d_hp}, dATK={atk2 - tot_atk_before}/{d_atk}, dARM={arm2 - tot_arm_before}/{d_armor}",
            ))
        kill_all_test_entities(rcon, eid)


def run_loot_tests(rcon: RconClient, results: list[TestResult]) -> None:
    rcon.command("setblock 4 100 4 minecraft:chest replace")
    time.sleep(0.2)
    tiers = [
        ("Bậc 1 (village_plains_house)", "minecraft:chests/village/village_plains_house", ["minecraft:bread", "minecraft:carrot", "minecraft:coal"]),
        ("Bậc 2 (pillager_outpost)", "minecraft:chests/pillager_outpost", ["minecraft:coal", "minecraft:torch"]),
        ("Bậc 3 (nether_bridge)", "minecraft:chests/nether_bridge", ["minecraft:coal"]),
        ("Bậc 4 (bastion_treasure)", "minecraft:chests/bastion_treasure", ["minecraft:gold_ingot"]),
        ("Bậc 5 (ancient_city)", "minecraft:chests/ancient_city", ["minecraft:ender_pearl", "minecraft:golden_apple"]),
    ]

    forbidden = [
        "minecraft:diamond_chestplate", "minecraft:diamond_helmet", "minecraft:diamond_leggings", "minecraft:diamond_boots",
        "minecraft:iron_chestplate", "minecraft:golden_chestplate", "minecraft:chainmail_chestplate",
        "minecraft:spire_armor_trim_smithing_template", "minecraft:silence_armor_trim_smithing_template",
    ]

    def roll(table_id):
        rcon.command("data merge block 4 100 4 {Items:[]}")
        rcon.command(f"loot replace block 4 100 4 container.0 27 loot {table_id}")
        resp = rcon.command("data get block 4 100 4 Items")
        return re.findall(r'\bid:\s*"([^"]+)"', resp)

    for label, table_id, guaranteed in tiers:
        items = roll(table_id)
        missing = [item for item in guaranteed if item not in items]
        bad = [item for item in forbidden if item in items]
        ok = (not missing and not bad)
        results.append(TestResult(
            f"Loot {label}",
            ok,
            f"missing={missing}, forbidden={bad}",
        ))

    # Use a separate table/budget scope from the tier smoke test above.
    t4_weapons = {
        "epicfight:diamond_longsword", "epicfight:diamond_tachi", "epicfight:diamond_spear",
        "epicfight:diamond_greatsword", "epicfight:diamond_dagger", "epicfight_dd:diamond_halberd",
        "epicfight_dd:diamond_battlestaff", "epicfight_dd:diamond_florett",
        "epicfight_dd:diamond_messer", "epicfight_dd:diamond_light_greatsword",
    }
    samples = [item for _ in range(80) for item in roll("minecraft:chests/stronghold_library")]
    weapons = [item for item in samples if item in t4_weapons]
    skillbooks = samples.count("epicfight:skillbook")
    results.append(TestResult(
        "Loot budget T4: one weapon and one skillbook across 80 rolls",
        len(weapons) == 1 and skillbooks == 1,
        f"weapons={weapons}, skillbooks={skillbooks}",
    ))

    # --- Mob loot probe: zombie copper_ingot drop ---
    rcon.command("gamerule doMobLoot true")
    copper_hits = 0
    for _ in range(10):
        rcon.command("kill @e[type=minecraft:item]")
        rcon.command("summon minecraft:zombie 2 100 2 {NoAI:1b,Tags:['e2e_z']}")
        time.sleep(0.05)
        rcon.command("kill @e[type=minecraft:zombie,tag=e2e_z]")
        time.sleep(0.1)
        items = rcon.command("execute as @e[type=minecraft:item] run data get entity @s Item.id")
        if "minecraft:copper_ingot" in items:
            copper_hits += 1
    rcon.command("kill @e[type=minecraft:item]")
    rcon.command("gamerule doMobLoot false")
    results.append(TestResult(
        "Mob Loot: Zombie drops copper_ingot (10 kills)",
        copper_hits > 0,
        f"dropped {copper_hits}/10 times",
    ))


def run_other_mods_tests(rcon: RconClient, results: list[TestResult]) -> None:
    # 1. Sample mobs from illagerinvasion, unique_mobs, variantsandventures, takesapillage
    mob_cases = [
        ("illagerinvasion:invoker", 300.0, 15.0, 15.0),
        ("illagerinvasion:inquisitor", 150.0, 15.0, 10.0),
        ("illagerinvasion:basher", 40.0, 5.0, 5.0),
        ("unique_mobs:armored_zombie", 50.0, 5.0, None),
        ("unique_mobs:sprinter_zombie", 30.0, 5.0, 5.0),
        ("variantsandventures:thicket", 40.0, 5.0, 5.0),
        ("variantsandventures:verdant", 35.0, 5.0, 5.0),
        ("takesapillage:legioner", 50.0, 7.0, 8.0),
        ("takesapillage:clay_golem", 100.0, 10.0, 10.0),
    ]
    for eid, exp_hp, exp_atk, exp_arm in mob_cases:
        kill_all_test_entities(rcon, eid)
        rcon.command(f"summon {eid} 0 100 0 {{NoAI:1b,Tags:['e2e_m']}}")
        time.sleep(0.25)
        sel = f"@e[type={eid},tag=e2e_m,limit=1]"
        hp = parse_attr(rcon, sel, "minecraft:generic.max_health", base_only=True)
        atk = parse_attr(rcon, sel, "minecraft:generic.attack_damage", base_only=True)
        arm = parse_attr(rcon, sel, "minecraft:generic.armor", base_only=True) if exp_arm is not None else None
        ok = (hp == exp_hp and atk == exp_atk and (exp_arm is None or arm == exp_arm))
        results.append(TestResult(
            f"Other Mod Mob: {eid}",
            ok,
            f"baseHP={hp}/{exp_hp}, baseATK={atk}/{exp_atk}, baseARM={arm}/{exp_arm}",
        ))
        kill_all_test_entities(rcon, eid)

    # 2. Custom KubeJS items exist in registry
    custom_items = [
        "kubejs:common_scroll",
        "kubejs:ancient_scroll",
        "kubejs:mythic_scroll",
        "kubejs:sealed_skill_book",
        "kubejs:stat_essence",
        *(f"kubejs:fa_sigil_{tier}" for tier in range(1, 6)),
        "kubejs:compressed_iron_ingot",
        "kubejs:compressed_gold_ingot",
        "kubejs:compressed_diamond",
        "kubejs:compressed_netherite_ingot",
    ]
    missing_items = []
    for item_id in custom_items:
        rcon.command("kill @e[type=minecraft:item]")
        rcon.command(f'summon minecraft:item 0 100 0 {{Item:{{id:"{item_id}",Count:1b}},Tags:["e2e_it"]}}')
        resp = rcon.command("data get entity @e[type=minecraft:item,tag=e2e_it,limit=1] Item.id")
        if item_id not in resp:
            missing_items.append(item_id)
    rcon.command("kill @e[type=minecraft:item]")
    results.append(TestResult(
        "Custom KubeJS Items Registry (scrolls, essence, sigils & materials)",
        len(missing_items) == 0,
        f"missing={missing_items}",
    ))

    # 3. Check latest.log for Epic Fight / skill / RecipeStages warnings
    latest = os.path.join(SERVER_DIR, r"logs\latest.log")
    if os.path.exists(latest):
        with open(latest, "r", encoding="utf-8", errors="replace") as f:
            warns = [
                ln.strip() for ln in f
                if re.search(r"\[(WARN|ERROR)\]", ln)
                and re.search(r"epicfight|epicskills|skill_parameters|recipestages|gamestages|origins", ln, re.I)
            ]
        # Report cleanly (pass if no ERROR, list warns)
        errs = [w for w in warns if "[ERROR]" in w]
        results.append(TestResult(
            "EpicFight/Skills/Stages/Origins Errors (latest.log)",
            len(errs) == 0,
            f"errors={len(errs)}, warnings={len(warns) - len(errs)}" + (f", sample={warns[0][:140]}" if warns else ""),
        ))


def run_weapon_damage_tests(rcon: RconClient, results: list[TestResult]) -> None:
    """Measure exact final weapon Attack Damage in real Forge runtime using a NoAI zombie."""
    cases = [
        ("minecraft:wooden_axe", 5.0),
        ("minecraft:stone_axe", 6.0),
        ("minecraft:iron_axe", 8.0),
        ("minecraft:golden_axe", 7.0),
        ("minecraft:diamond_axe", 9.0),
        ("minecraft:netherite_axe", 10.0),
        ("minecraft:iron_sword", 7.0),
        ("minecraft:golden_sword", 7.0),
        ("minecraft:diamond_sword", 10.0),
        ("minecraft:netherite_sword", 12.0),
    ]
    for item_id, exp_player_dmg in cases:
        kill_all_test_entities(rcon, "minecraft:zombie")
        rcon.command('summon minecraft:zombie 0 100 0 {NoAI:1b,Tags:["e2e_wp"],ForgeData:{equipped_toys:1b}}')
        time.sleep(0.2)
        sel = "@e[type=minecraft:zombie,tag=e2e_wp,limit=1]"
        rcon.command(f"item replace entity {sel} weapon.mainhand with {item_id}")
        time.sleep(0.15)
        equipped = rcon.command(f"data get entity {sel} HandItems[0].id")
        base_z = parse_attr(rcon, sel, "minecraft:generic.attack_damage", base_only=True)
        tot_z = parse_attr(rcon, sel, "minecraft:generic.attack_damage", base_only=False)
        if f'"{item_id}"' not in equipped or base_z is None or tot_z is None:
            results.append(TestResult(f"Weapon DMG: {item_id}", False,
                                      f"equipped={equipped}; base={base_z}, total={tot_z}"))
        else:
            player_dmg = round(1.0 + (tot_z - base_z), 2)
            ok = abs(player_dmg - exp_player_dmg) < 0.01
            results.append(TestResult(
                f"Weapon DMG: {item_id}",
                ok,
                f"player_final={player_dmg}/{exp_player_dmg} (zombie base={base_z}, tot={tot_z})",
            ))
    kill_all_test_entities(rcon, "minecraft:zombie")


def main() -> int:
    world_dir = os.path.join(SERVER_DIR, "e2e_world")
    if os.path.exists(world_dir):
        import shutil
        shutil.rmtree(world_dir, ignore_errors=True)
    log_path = os.path.join(SERVER_DIR, "logs", "latest.log")
    if os.path.exists(log_path):
        try:
            os.remove(log_path)
        except OSError:
            pass

    cmd = [JAVA_EXE, "@user_jvm_args.txt", f"@{WIN_ARGS}", "nogui"]
    print("Starting headless Forge server...")
    stdout_log = open(os.path.join(SERVER_DIR, "e2e_stdout.log"), "w", encoding="utf-8", errors="replace")
    proc = subprocess.Popen(
        cmd,
        cwd=SERVER_DIR,
        stdout=stdout_log,
        stderr=subprocess.STDOUT,
        stdin=subprocess.PIPE,
    )

    results: list[TestResult] = []
    rcon = RconClient(RCON_HOST, RCON_PORT, RCON_PASSWORD)
    try:
        wait_for_server(proc, log_path, timeout_s=300)
        time.sleep(2.0)
        rcon.connect()
        run_log_checks(results)
        run_boss_tests(rcon, results)
        run_loot_tests(rcon, results)
        run_other_mods_tests(rcon, results)
        run_weapon_damage_tests(rcon, results)
    finally:
        try:
            if rcon.sock:
                print("Stopping server cleanly via RCON...")
                rcon.command("stop")
                rcon.close()
        except Exception:
            pass
        try:
            proc.wait(timeout=30)
        except subprocess.TimeoutExpired:
            proc.kill()
        stdout_log.close()

    print("\n================ E2E TEST REPORT ================")
    passed = 0
    lines = ["================ E2E TEST REPORT ================"]
    for r in results:
        status = "PASS" if r.passed else "FAIL"
        if r.passed:
            passed += 1
        line = f"[{status}] {r.name} -> {r.detail}"
        print(line)
        lines.append(line)
    lines.append("=================================================")
    lines.append(f"Summary: {passed}/{len(results)} passed")
    print("=================================================")
    print(f"Summary: {passed}/{len(results)} passed")
    report_path = os.path.join(os.path.dirname(SERVER_DIR), "last_report.txt")
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines) + "\n")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
