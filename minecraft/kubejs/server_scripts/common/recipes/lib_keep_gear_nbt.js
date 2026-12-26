// priority: 100
// server_scripts/common/recipes/lib_keep_gear_nbt.js
// -----------------------------------------------------------------
// Reusable KubeJS helper to preserve raw Enchantments (uncapped,
// compatible with Tool Leveling levels XI+), RepairCost, custom name,
// and any extra mod/ToolLeveling NBT tags when upgrading gear in a
// Crafting Table via .modifyResult(...).
//
// Usage:
//   event.shaped(out, pattern, keys)
//       .modifyResult(global.keepGearNbt('minecraft:iron_chestplate'));
// -----------------------------------------------------------------

global.keepGearNbt = function (sourceItemId) {
    return function (grid, result) {
        let src = grid.find(sourceItemId);
        if (!src || src.isEmpty() || !src.hasNBT()) return result;

        let srcTag = src.nbt.copy();
        // Reset damage so the upgraded armor always comes out fresh
        srcTag.remove('Damage');

        if (result.hasNBT()) {
            let merged = result.nbt.copy();
            let keys = srcTag.getAllKeys();
            keys.forEach(k => {
                merged.put(k, srcTag.get(k));
            });
            return result.withNBT(merged);
        }
        return result.withNBT(srcTag);
    };
};
