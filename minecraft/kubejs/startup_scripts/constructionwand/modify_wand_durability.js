// priority: -100
// startup_scripts/constructionwand/modify_wand_durability.js
// Sets maxDamage (durability) to 99999 for all damageable Construction Wands
// (stone_wand, iron_wand, diamond_wand), leaving infinity_wand unbreakable.

ItemEvents.modification(event => {
    if (!Platform.isLoaded('constructionwand')) return;
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
    let count = 0;

    ForgeRegistries.ITEMS.forEach(item => {
        try {
            let key = ForgeRegistries.ITEMS.getKey(item);
            if (!key || String(key.getNamespace()) !== 'constructionwand') return;
            if (item.getMaxDamage() > 0) {
                event.modify(String(key), modified => {
                    modified.maxDamage = 99999;
                });
                count++;
            }
        } catch (e) {}
    });

    console.info('[ConstructionWand] Set maxDamage=99999 for ' + count + ' wands.');
});
