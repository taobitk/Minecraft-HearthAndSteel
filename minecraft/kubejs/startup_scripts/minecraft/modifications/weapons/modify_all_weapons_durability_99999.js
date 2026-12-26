// priority: -100
// startup_scripts/minecraft/modifications/weapons/modify_all_weapons_durability_99999.js
// -----------------------------------------------------------------
// Nâng độ bền (maxDamage) của TOÀN BỘ vũ khí trong pack lên 99999.
// - Giữ nguyên các món vô hạn độ bền (maxDamage >= 99999).
// - Chỉ tác động vũ khí (SwordItem, AxeItem, BowItem, CrossbowItem,
//   TridentItem, và WeaponItem của Epic Fight), KHÔNG đụng giáp/cuốc/xẻng/cần câu.
// -----------------------------------------------------------------

ItemEvents.modification(event => {
    const TARGET_DURABILITY = 99999;

    const SwordItem = Java.loadClass('net.minecraft.world.item.SwordItem');
    const AxeItem = Java.loadClass('net.minecraft.world.item.AxeItem');
    const BowItem = Java.loadClass('net.minecraft.world.item.BowItem');
    const CrossbowItem = Java.loadClass('net.minecraft.world.item.CrossbowItem');
    const TridentItem = Java.loadClass('net.minecraft.world.item.TridentItem');
    let EFWeaponItem = null;
    try {
        EFWeaponItem = Java.loadClass('yesman.epicfight.world.item.WeaponItem');
    } catch (e) {}

    const WEAPON_MOD_IDS = [
        'minecraft', 'epicfight', 'epicfight_dd', 'epicfight_awaken',
        'wom', 'efn', 'cdmoveset', 'simplyswords', 'epic_mobs',
        'essence', 'tkvm_undead', 'refm', 'invincible_dmc',
        'aquaculture', 'prefab', 'womplus', 'epicfightx',
        'epic_fight_avalon', 'epicfight_arachne', 'epicfight_leonidas'
    ];

    const isWeaponItem = (item) => {
        if (item instanceof SwordItem) return true;
        if (item instanceof AxeItem) return true;
        if (item instanceof BowItem) return true;
        if (item instanceof CrossbowItem) return true;
        if (item instanceof TridentItem) return true;
        if (EFWeaponItem != null && item instanceof EFWeaponItem) return true;
        return false;
    };

    const modSet = {};
    WEAPON_MOD_IDS.forEach(m => {
        if (m === 'minecraft' || Platform.isLoaded(m)) modSet[m] = true;
    });

    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
    let changed = 0;
    const it = ForgeRegistries.ITEMS.getEntries().iterator();
    let entry, rl, ns, item, curMax;
    while (it.hasNext()) {
        entry = it.next();
        rl = entry.getKey().location();
        ns = String(rl.getNamespace());
        if (!modSet[ns]) continue;
        item = entry.getValue();
        if (!isWeaponItem(item)) continue;
        curMax = item.getMaxDamage();
        if (curMax > 0 && curMax < TARGET_DURABILITY) {
            event.modify(String(rl), modified => {
                modified.setMaxDamage(TARGET_DURABILITY);
            });
            changed++;
        }
    }

    console.info('[WeaponDurability] Set maxDamage=' + TARGET_DURABILITY + ' for ' + changed + ' weapons.');
});
