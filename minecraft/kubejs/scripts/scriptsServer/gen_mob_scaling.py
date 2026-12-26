#!/usr/bin/env python3
"""
gen_mob_scaling.py
------------------
CLI tool tự động sinh file KubeJS (JavaScript) để thêm cơ chế
"mỗi lần giết mob xong, lần sau nó spawn ra với chỉ số cao hơn".

Chuẩn kiến trúc KubeJS:
  1. Chỉ số gốc (Base HP / Base ATK ở Cấp 1):
     -> Sinh vào startup_scripts/<namespace>/modifications/modify_<mob>_attributes.js
        sử dụng EntityJSEvents.attributes(...)
  2. Bước nhảy tăng tiến (+HP, +ATK mỗi lần kill):
     -> Sinh vào server_scripts/<namespace>/mechanics/mech_<mob>_scaling.js
        sử dụng AttributeModifier (ADDITION) và persistentData

Cách dùng:
    python gen_mob_scaling.py --entity "epicfight_leonidas:leonidas" --base-hp 2000 --base-atk 30 --hp 500 --atk 20 --name "Leonidas"
    python gen_mob_scaling.py --entity "iceandfire:fire_dragon" --hp 150 --atk 8
    python gen_mob_scaling.py --entity "alexmobs:warped_mosco" --hp 80 --atk 5 --name "Warped Mosco"

Tham số:
    --entity    (bắt buộc) Entity ID đầy đủ, ví dụ: epicfight_leonidas:leonidas
    --base-hp   Base Max HP khởi đầu ở Cấp 1 (mặc định: 0 = giữ nguyên gốc)
    --base-atk  Base ATK khởi đầu ở Cấp 1 (mặc định: 0 = giữ nguyên gốc)
    --hp        Số HP tăng thêm mỗi bước nhảy / lần bị giết (mặc định: 100)
    --atk       Số ATK tăng thêm mỗi bước nhảy / lần bị giết (mặc định: 5)
    --name      Tên hiển thị thân thiện (mặc định: tự suy từ entity ID)
    --out       Thư mục server output (mặc định: tự suy theo namespace)
    --no-owner  Bỏ qua check owner (mặc định: có check, bỏ qua pet của player)
"""

import argparse
import os
import sys
import uuid
import re


STARTUP_TEMPLATE = '''\
// startup_scripts/{namespace}/modifications/modify_{name_lower}_attributes.js
// -----------------------------------------------------------------
// Thiết lập chỉ số gốc (Base Attributes) cho {label}
// Base Max HP: {base_hp} | Base Attack Damage: {base_atk}
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {{
    event.modify('{entity_id}', builder => {{
{attributes_code}
    }});
}});
'''

SERVER_TEMPLATE = '''\
// server_scripts/{namespace}/mechanics/mech_{name_lower}_scaling.js
// -----------------------------------------------------------------
// Cơ chế Tăng tiến Sức mạnh {label} (World Scope)
// Chỉ số gốc : {base_desc} (cấu hình tại startup_scripts)
// Bước nhảy   : +{hp_bonus} Max HP, +{atk_bonus} Attack Damage mỗi lần bị tiêu diệt
// -------------------------------------------------------

(function () {{
    const UUID = Java.loadClass('java.util.UUID');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

    const ENTITY_ID  = '{entity_id}';
    const KILL_KEY   = '{kill_key}';
    const BONUS_HP   = {hp_bonus};   // HP tăng thêm mỗi lần kill (bước nhảy)
    const BONUS_ATK  = {atk_bonus};  // ATK tăng thêm mỗi lần kill (bước nhảy)
    const BASE_HP    = {base_hp};    // Base HP hiển thị
    const BASE_ATK   = {base_atk};   // Base ATK hiển thị
    const LABEL      = '{label}';

    const SCALE_HP_UUID  = UUID.fromString('{uuid_hp}');
    const SCALE_ATK_UUID = UUID.fromString('{uuid_atk}');

    // Nhận diện entity mục tiêu chuẩn xác
    function isTarget(entity) {{
        if (!entity || !entity.isLiving() || entity.isPlayer()) return false;
        let t = '';
        try {{
            if (entity.type && entity.type.id) t = String(entity.type.id);
            else if (entity.typeId) t = String(entity.typeId);
            else t = String(entity.type);
        }} catch (e) {{
            t = String(entity.type);
        }}
        return t === ENTITY_ID || t.toLowerCase().includes(ENTITY_ID.toLowerCase());
    }}

    // Áp dụng bước nhảy tăng tiến cho entity vừa xuất hiện
    function applyScaling(entity, server) {{
        if (!isTarget(entity)) return;
{owner_check}
        // Chống lặp: chỉ buff 1 lần mỗi lần spawn
        if (entity.tags.contains('mob_scaled')) return;
        entity.addTag('mob_scaled');

        if (!server) server = entity.server || (entity.level ? entity.level.server : null);
        if (!server) return;

        let kills = server.persistentData.getInt(KILL_KEY);
        if (kills <= 0) {{
            console.info('[MobScaling] ' + LABEL + ' xuat hien (Cap 1, chi so goc: ' + (BASE_HP > 0 ? BASE_HP + ' HP' : 'mac dinh') + ').');
            let msg = '\\u00a76[Cap 1] \\u00a7c\\u00a7l' + LABEL + '\\u00a7r' + (BASE_HP > 0 ? ' \\u00a7e(' + BASE_HP + ' HP, ' + BASE_ATK + ' ATK)' : '') + ' \\u00a7eda xuat hien!\\u00a7r';
            server.tell(msg);
            return;
        }}

        let bonusHp  = kills * BONUS_HP;
        let bonusAtk = kills * BONUS_ATK;

        let hpAttr = entity.getAttribute('minecraft:generic.max_health');
        if (hpAttr) {{
            hpAttr.removeModifier(SCALE_HP_UUID);
            hpAttr.addTransientModifier(new AttributeModifier(SCALE_HP_UUID, 'Mob Scaling HP', bonusHp, Operation.ADDITION));
            entity.health = hpAttr.getValue();
        }}

        let atkAttr = entity.getAttribute('minecraft:generic.attack_damage');
        if (atkAttr) {{
            atkAttr.removeModifier(SCALE_ATK_UUID);
            atkAttr.addTransientModifier(new AttributeModifier(SCALE_ATK_UUID, 'Mob Scaling ATK', bonusAtk, Operation.ADDITION));
        }}

        let totalHp = hpAttr ? Math.round(hpAttr.getValue()) : (BASE_HP + bonusHp);
        let totalAtk = atkAttr ? Math.round(atkAttr.getValue()) : (BASE_ATK + bonusAtk);
        let msg = '\\u00a76[Cap ' + (kills + 1) + '] \\u00a7c\\u00a7l' + LABEL
                + '\\u00a7r \\u00a7e(+' + bonusHp + ' HP, +' + bonusAtk + ' ATK'
                + ' \\u2192 Tong: \\u00a7a' + totalHp + ' HP\\u00a7e, \\u00a7c' + totalAtk + ' ATK\\u00a7e)\\u00a7r';
        console.info('[MobScaling] ' + msg);
        server.tell(msg);
    }}

    // Khi spawn
    EntityEvents.spawned(event => {{
        try {{ applyScaling(event.entity, event.server); }}
        catch (err) {{ console.error('[MobScaling] Spawn error: ' + err); }}
    }});

    // Dự phòng: đòn đánh đầu tiên
    EntityEvents.hurt(event => {{
        try {{ applyScaling(event.entity, event.server); }}
        catch (err) {{ console.error('[MobScaling] Hurt error: ' + err); }}
    }});

    // Khi bị giết → tăng kill count
    EntityEvents.death(event => {{
        try {{
            let entity = event.entity;
            if (!isTarget(entity)) return;
{owner_check_death}
            let server = event.server || entity.server || (entity.level ? entity.level.server : null);
            if (!server) return;

            let kills    = server.persistentData.getInt(KILL_KEY);
            let newKills = kills + 1;
            server.persistentData.putInt(KILL_KEY, newKills);

            let nextTotalHp  = (BASE_HP > 0 ? BASE_HP : 0) + (newKills * BONUS_HP);
            let nextTotalAtk = (BASE_ATK > 0 ? BASE_ATK : 0) + (newKills * BONUS_ATK);
            let nextHpStr = BASE_HP > 0 ? 'Tong: ' + nextTotalHp + ' HP' : '+' + (newKills * BONUS_HP) + ' HP';
            let nextAtkStr = BASE_ATK > 0 ? 'Tong: ' + nextTotalAtk + ' ATK' : '+' + (newKills * BONUS_ATK) + ' ATK';

            let msg = '\\u00a7a\\u00a7l[Chien Tich] \\u00a7fDa ha guc \\u00a7c' + LABEL
                    + '\\u00a7f! Tong so lan ha: \\u00a7e' + newKills
                    + '\\u00a7f. Lan sau xuat hien se dat \\u00a76[Cap ' + (newKills + 1) + ']'
                    + ' \\u00a7a(' + nextHpStr + ', ' + nextAtkStr + ')\\u00a7f!';
            console.info('[MobScaling] ' + msg);
            server.tell(msg);
        }} catch (err) {{
            console.error('[MobScaling] Death error: ' + err);
        }}
    }});
}})();
'''

OWNER_CHECK_SPAWN = """\
        // Bo qua neu la pet/companion cua nguoi choi
        try { if (entity.owner != null) return; } catch (e) {}
"""

OWNER_CHECK_DEATH = """\
            // Khong tinh kill neu la pet/companion
            try { if (entity.owner != null) return; } catch (e) {}
"""


def make_kill_key(entity_id: str) -> str:
    """Tạo key lưu kill count từ entity ID, an toàn cho persistentData."""
    safe = re.sub(r'[^a-z0-9_]', '_', entity_id.lower())
    return 'mob_kills_' + safe


def make_label(entity_id: str) -> str:
    """Tạo tên hiển thị từ entity ID nếu không được cung cấp."""
    parts = entity_id.split(':')
    name_part = parts[-1] if parts else entity_id
    return ' '.join(w.capitalize() for w in name_part.split('_'))


def make_uuids():
    """Sinh 2 UUID ngẫu nhiên cho HP và ATK modifier."""
    return str(uuid.uuid4()), str(uuid.uuid4())


def find_kubejs_root():
    for candidate in ['.', '..', os.path.join('..', '..')]:
        if os.path.isdir(os.path.join(candidate, 'server_scripts')) and os.path.isdir(os.path.join(candidate, 'startup_scripts')):
            return os.path.abspath(candidate)
    return None


def main():
    parser = argparse.ArgumentParser(
        description='Sinh file KubeJS scaling cho một mob bất kỳ.',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=__doc__
    )
    parser.add_argument('--entity', required=True,
                        help='Entity ID đầy đủ, ví dụ: epicfight_leonidas:leonidas')
    parser.add_argument('--base-hp', type=int, default=0,
                        help='Base Max HP khởi đầu ở Cấp 1 (mặc định: 0 = giữ nguyên gốc)')
    parser.add_argument('--base-atk', type=int, default=0,
                        help='Base ATK khởi đầu ở Cấp 1 (mặc định: 0 = giữ nguyên gốc)')
    parser.add_argument('--hp', type=int, default=100,
                        help='HP tăng thêm mỗi lần kill / bước nhảy (mặc định: 100)')
    parser.add_argument('--atk', type=int, default=5,
                        help='ATK tăng thêm mỗi lần kill / bước nhảy (mặc định: 5)')
    parser.add_argument('--name', default=None,
                        help='Tên hiển thị (mặc định: tự suy từ entity ID)')
    parser.add_argument('--out', default=None,
                        help='Thư mục server scripts output (mặc định: tự suy theo namespace)')
    parser.add_argument('--no-owner', action='store_true',
                        help='Tắt check owner (mặc định: có check, bỏ qua pet của player)')

    args = parser.parse_args()

    entity_id   = args.entity.strip()
    base_hp     = args.base_hp
    base_atk    = args.base_atk
    hp_bonus    = args.hp
    atk_bonus   = args.atk
    label       = args.name if args.name else make_label(entity_id)
    check_owner = not args.no_owner

    if ':' not in entity_id:
        print(f"[!] Canh bao: entity ID '{entity_id}' khong co namespace (thieu dau ':').")
        print("    Vi du dung: epicfight_leonidas:leonidas")

    parts = entity_id.split(':')
    namespace = parts[0] if len(parts) > 1 else 'kubejs'
    entity_name = parts[-1]
    name_lower = re.sub(r'[^a-z0-9_]', '_', entity_name.lower())

    kubejs_root = find_kubejs_root()

    # 1. XỬ LÝ STARTUP SCRIPT (Nếu có cấu hình Base HP / Base ATK)
    if base_hp > 0 or base_atk > 0:
        attr_lines = []
        if base_hp > 0:
            attr_lines.append(f"        builder.add('minecraft:generic.max_health', {float(base_hp)});")
        if base_atk > 0:
            attr_lines.append(f"        builder.add('minecraft:generic.attack_damage', {float(base_atk)});")
        attributes_code = "\n".join(attr_lines)

        startup_code = STARTUP_TEMPLATE.format(
            namespace=namespace,
            name_lower=name_lower,
            label=label,
            base_hp=base_hp,
            base_atk=base_atk,
            entity_id=entity_id,
            attributes_code=attributes_code
        )

        startup_dir = os.path.join(kubejs_root, 'startup_scripts', namespace, 'modifications') if kubejs_root else os.path.join('startup_scripts', namespace, 'modifications')
        os.makedirs(startup_dir, exist_ok=True)
        startup_file = os.path.join(startup_dir, f'modify_{name_lower}_attributes.js')
        with open(startup_file, 'w', encoding='utf-8') as f:
            f.write(startup_code)
        print(f"[OK Startup] Da tao: {startup_file}")
        print(f"             Base stats: {base_hp} Max HP / {base_atk} ATK (Cap 1)")

    # 2. XỬ LÝ SERVER SCRIPT (Bước nhảy tăng tiến scaling)
    uuid_hp, uuid_atk = make_uuids()
    kill_key = make_kill_key(entity_id)
    owner_spawn = OWNER_CHECK_SPAWN if check_owner else ''
    owner_death = OWNER_CHECK_DEATH if check_owner else ''

    base_desc = f"{base_hp} Max HP, {base_atk} ATK" if (base_hp > 0 or base_atk > 0) else "Giu nguyen mac dinh"

    server_code = SERVER_TEMPLATE.format(
        namespace=namespace,
        name_lower=name_lower,
        label=label,
        base_desc=base_desc,
        hp_bonus=hp_bonus,
        atk_bonus=atk_bonus,
        base_hp=base_hp,
        base_atk=base_atk,
        entity_id=entity_id,
        kill_key=kill_key,
        uuid_hp=uuid_hp,
        uuid_atk=uuid_atk,
        owner_check=owner_spawn,
        owner_check_death=owner_death
    )

    if args.out:
        server_dir = args.out
    elif kubejs_root:
        server_dir = os.path.join(kubejs_root, 'server_scripts', namespace, 'mechanics')
    else:
        server_dir = os.path.join('server_scripts', namespace, 'mechanics')

    os.makedirs(server_dir, exist_ok=True)
    server_file = os.path.join(server_dir, f'mech_{name_lower}_scaling.js')
    with open(server_file, 'w', encoding='utf-8') as f:
        f.write(server_code)

    print(f"[OK Server ] Da tao: {server_file}")
    print(f"             Entity  : {entity_id}")
    print(f"             Label   : {label}")
    print(f"             Buoc nhay: +{hp_bonus} HP / +{atk_bonus} ATK per kill")
    print(f"             Owner   : {'check (skip pet)' if check_owner else 'no check'}")
    print()
    print("Huong dan ap dung:")
    print("  1. Reload server: /kubejs reload server_scripts")
    if base_hp > 0 or base_atk > 0:
        print("  2. Do co sua startup_scripts: Hay khoi dong lai game hoac chay /kubejs reload startup_scripts")


if __name__ == '__main__':
    main()
