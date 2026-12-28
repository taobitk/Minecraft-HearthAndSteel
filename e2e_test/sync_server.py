"""Sync mods, config, and kubejs from PrismLauncher instance into headless E2E test server."""

import os
import shutil

INSTANCE_MC = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "minecraft"))
SERVER_DIR = os.environ.get("NEWGAME_TEST_SERVER", os.path.join(os.path.dirname(__file__), "server"))

# Client-only mods that must not be loaded on a headless Forge server
CLIENT_ONLY_PREFIXES = (
    "oculus-",
    "embeddium-",
    "immediatelyfast-",
    "entityculling-",
    "dynamiclights-",
    "sodiumdynamiclights-",
    "sodiumoptionsapi-",
    "cullleaves-",
    "badoptimizations-",
    "appleskin-",
    "classicbar-",
    "clear-water-",
    "controlling-",
    "searchables-",
    "mousetweaks-",
    "inventorysorter-",
    "toolswap-",
    "cosmeticarmorreworked-",
    "gpumemleakfix-",
    "advanced-xray-",
    "betterlockon-",
    "simplytooltips-",
    "cutthrough-",
    "probejs-",
    "canary-",
    "epicfight x curios compat",
)

# Client-only suffixes/substrings
CLIENT_ONLY_SUBSTRINGS = ()


def is_client_only(filename: str) -> bool:
    low = filename.lower()
    if low.endswith(".disabled"):
        return True
    if low.startswith(CLIENT_ONLY_PREFIXES):
        return True
    if any(sub in low for sub in CLIENT_ONLY_SUBSTRINGS):
        return True
    return False


def sync_mods() -> tuple[int, list[str]]:
    src = os.path.join(INSTANCE_MC, "mods")
    dst = os.path.join(SERVER_DIR, "mods")
    if os.path.exists(dst):
        shutil.rmtree(dst)
    os.makedirs(dst, exist_ok=True)

    copied = 0
    skipped = []
    for name in sorted(os.listdir(src)):
        full = os.path.join(src, name)
        if not os.path.isfile(full) or not name.lower().endswith(".jar"):
            continue
        if is_client_only(name):
            skipped.append(name)
            continue
        shutil.copy2(full, os.path.join(dst, name))
        copied += 1
    return copied, skipped


def sync_dir(rel_name: str) -> None:
    src = os.path.join(INSTANCE_MC, rel_name)
    dst = os.path.join(SERVER_DIR, rel_name)
    if os.path.exists(dst):
        shutil.rmtree(dst)
    if os.path.exists(src):
        shutil.copytree(src, dst)


def write_server_files() -> None:
    with open(os.path.join(SERVER_DIR, "eula.txt"), "w", encoding="utf-8") as f:
        f.write("eula=true\n")

    props = "\n".join([
        "enable-rcon=true",
        f"rcon.port={os.environ.get('NEWGAME_TEST_RCON_PORT', '25575')}",
        f"rcon.password={os.environ.get('NEWGAME_TEST_RCON_PASSWORD', 'e2etest')}",
        f"server-port={os.environ.get('NEWGAME_TEST_GAME_PORT', '25565')}",
        "server-ip=127.0.0.1",
        "online-mode=false",
        "level-name=e2e_world",
        "level-type=minecraft\\:flat",
        "spawn-monsters=false",
        "spawn-animals=false",
        "spawn-npcs=false",
        "do-daylight-cycle=false",
        "difficulty=normal",
        "gamemode=creative",
        "allow-flight=true",
        "enable-command-block=true",
        "max-tick-time=-1",
        "view-distance=4",
        "simulation-distance=4",
        "motd=newGame E2E Test Server",
    ]) + "\n"
    with open(os.path.join(SERVER_DIR, "server.properties"), "w", encoding="utf-8") as f:
        f.write(props)

    with open(os.path.join(SERVER_DIR, "user_jvm_args.txt"), "w", encoding="utf-8") as f:
        f.write("-Xms2G\n-Xmx4G\n")


def main() -> None:
    os.makedirs(SERVER_DIR, exist_ok=True)
    copied, skipped = sync_mods()
    sync_dir("config")
    sync_dir("kubejs")
    sync_dir("defaultconfigs")
    write_server_files()
    print(f"Synced {copied} server mods (skipped {len(skipped)} client-only/disabled):")
    for s in skipped:
        print(f"  - {s}")
    print("Synced config/, kubejs/, defaultconfigs/, eula.txt, server.properties, user_jvm_args.txt")


if __name__ == "__main__":
    main()
