"""Static checks for the pack's data and cross-file progression contracts."""

import json
import re
from collections import Counter
from pathlib import Path
from zipfile import BadZipFile, ZipFile


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def recipe_codex(mc):
    jars = sorted((mc / "mods").glob("recipe_codex-*.jar"))
    if len(jars) != 1:
        raise ValueError(f"Expected one enabled Recipe Codex JAR; found {jars}")
    return jars[0]


def check_pack(mc: Path, report):
    kjs = mc / "kubejs"
    server = kjs / "server_scripts"
    paths = sorted(
        path
        for root in (kjs / "data", kjs / "assets", mc / "config" / "incontrol")
        for path in root.rglob("*.json")
    )
    invalid = []
    for path in paths:
        try:
            read_json(path)
        except (ValueError, OSError) as exc:
            invalid.append(f"{path.relative_to(mc)}: {exc}")
    report("DATA-JSON", bool(paths) and not invalid, f"{len(paths)} files; invalid: {invalid}")

    jars = sorted((mc / "mods").glob("*.jar"))
    invalid = []
    for jar in jars:
        try:
            with ZipFile(jar) as archive:
                if not archive.namelist():
                    invalid.append(jar.name)
        except (BadZipFile, OSError):
            invalid.append(jar.name)
    report("MOD-JARS", bool(jars) and not invalid, f"{len(jars)} archives; unreadable: {invalid}")

    stage_id = re.compile(r"""['"](stage_craft_[a-z0-9_]+)['"]""")
    stage_pools = {}
    for tier in ("common", "ancient", "mythic"):
        script = server / "kubejs" / "mechanics" / f"{tier}_scroll_gacha.js"
        stage_pools[tier] = stage_id.findall(script.read_text(encoding="utf-8"))
    scroll_ids = Counter(stage for pool in stage_pools.values() for stage in pool)
    duplicates = sorted(stage for stage, count in scroll_ids.items() if count > 1)
    report("SCROLL-POOLS", all(stage_pools.values()) and not duplicates,
           f"{ {tier: len(pool) for tier, pool in stage_pools.items()} }; duplicates: {duplicates}")
    # Allow stage IDs passed through recipe helpers as well as direct .stage("...") calls.
    recipe_refs = {
        stage for path in server.rglob("*.js") if "recipes" in path.relative_to(server).parts
        for stage in stage_id.findall(path.read_text(encoding="utf-8"))
    }
    missing = sorted(scroll_ids.keys() - recipe_refs)
    report("SCROLL-RECIPE-REFS", bool(recipe_refs) and not missing,
           f"{len(recipe_refs)} recipe stage references; missing references: {missing}")

    tracker = (server / "common" / "loot_budget_tracker.js").read_text(encoding="utf-8")
    pool = re.search(r"const\s+SKILL_POOLS\s*=\s*\{(.*?)\};", tracker, re.S)
    tiers = {
        int(tier): re.findall(r"""['"]([\w]+:[\w/]+)['"]""", items)
        for tier, items in re.findall(r"(\d+)\s*:\s*\[([^\]]*)\]", pool[1] if pool else "")
    }
    skills = Counter(skill for items in tiers.values() for skill in items)
    duplicates = sorted(skill for skill, count in skills.items() if count > 1)
    report("SKILL-POOLS", set(tiers) == set(range(1, 6)) and all(tiers.values()) and not duplicates,
           f"{len(skills)} skills in {len(tiers)} tiers; duplicates: {duplicates}")

    try:
        with ZipFile(recipe_codex(mc)) as archive:
            data_dir = "assets/recipe_codex/data/"
            entries = json.loads(archive.read(data_dir + "codex_entries.json"))
            codex_skills = json.loads(archive.read(data_dir + "codex_skills.json"))
        if not all(isinstance(items, list) and items and all(
            isinstance(item, dict) and isinstance(item.get("id"), str) and item["id"]
            for item in items
        ) for items in (entries, codex_skills)):
            raise ValueError("Both Codex files must contain entries with item or skill IDs")
        codex_stages = {entry["stage"] for entry in entries if entry.get("stage")}
        codex_ids = Counter(entry["id"] for entry in codex_skills)
        missing_skills = sorted(skills.keys() - codex_ids.keys())
        duplicate_skills = sorted(skill for skill, count in codex_ids.items() if count > 1)
        unknown_stages = sorted(codex_stages - recipe_refs)
        report("CODEX-ASSETS", not (missing_skills or duplicate_skills or unknown_stages),
               f"{len(entries)} entries, {len(codex_skills)} skills; missing skills: {missing_skills}; "
               f"duplicate skills: {duplicate_skills}; unknown stages: {unknown_stages}")
    except (BadZipFile, KeyError, TypeError, ValueError, OSError) as exc:
        report("CODEX-ASSETS", False, str(exc))

    layer = read_json(kjs / "data" / "origins" / "origin_layers" / "origin.json")
    origin_ids = layer.get("origins", [])
    origins = kjs / "data" / "hearth_steel" / "origins"
    expected = {"hearth_steel:" + path.stem for path in origins.glob("*.json")}
    report("ORIGIN-LAYER", bool(expected) and layer.get("replace") is True
           and set(origin_ids) == expected and len(origin_ids) == len(expected),
           f"layer: {origin_ids}; files: {sorted(expected)}")

    phases = read_json(mc / "config" / "incontrol" / "phases.json")
    phase_names = [phase.get("name") for phase in phases]
    names = set(phase_names)
    required = {"night_time", "day_time", "d1_3", "d4_6", "d7_9", "d10_plus", "e_locked"}
    spawners = read_json(mc / "config" / "incontrol" / "spawner.json")
    unknown = sorted({name for rule in spawners for name in rule.get("phase", [])} - names)
    report("SPAWN-PHASES", bool(spawners) and required <= names and len(names) == len(phase_names) and not unknown,
           f"{len(spawners)} rules, {len(names)} phases; unknown phases: {unknown}")

    chapters = mc / "config" / "ftbquests" / "quests" / "chapters"
    missing = [name for name in ("guide", "structures", "boss", "farming", "fishing")
               if not (chapters / f"{name}.snbt").is_file()]
    report("QUEST-CHAPTERS", not missing, f"missing: {missing}")
