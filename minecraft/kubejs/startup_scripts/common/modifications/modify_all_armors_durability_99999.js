// priority: -100
// startup_scripts/common/modifications/modify_all_armors_durability_99999.js
// -----------------------------------------------------------------
// Sets maxDamage (durability) to 99999 for EVERY ArmorItem registered
// across vanilla and all installed mods.
// -----------------------------------------------------------------

ItemEvents.modification(event => {
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
    const ArmorItem = Java.loadClass('net.minecraft.world.item.ArmorItem');
    let count = 0;

    ForgeRegistries.ITEMS.forEach(item => {
        try {
            if (item instanceof ArmorItem) {
                let key = ForgeRegistries.ITEMS.getKey(item);
                if (key) {
                    event.modify(String(key), modified => {
                        modified.maxDamage = 99999;
                    });
                    count++;
                }
            }
        } catch (e) {}
    });

    console.info('[AllArmorDurability] Set maxDamage=99999 for ' + count + ' armor items.');
});
