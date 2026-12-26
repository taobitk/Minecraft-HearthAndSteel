// startup_scripts/common/modifications/modify_mod_armors.js
// -----------------------------------------------------------------
// Unified Armor Overhaul for all 16 armor sets via Forge
// ItemAttributeModifierEvent (works on vanilla, WoM, EFN, Essence,
// Aquaculture, and custom KubeJS armors alike!).
// Replaces ARMOR, ARMOR_TOUGHNESS, and (where set) MAX_HEALTH.
// Keeps Knockback Resistance and mod-native passives intact.
// -----------------------------------------------------------------

; (function () {
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    const Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
    const UUID = Java.loadClass('java.util.UUID');
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');

    const SLOT_UUIDS = {
        HEAD:  { arm: UUID.fromString('2AD3F246-FEE1-4E67-B886-69FD380BB150'), tgh: UUID.fromString('2AD3F246-FEE1-4E67-B886-69FD380BB151'), hp: UUID.fromString('2AD3F246-FEE1-4E67-B886-69FD380BB152') },
        CHEST: { arm: UUID.fromString('9F3D476D-C118-4544-8365-64846904B48E'), tgh: UUID.fromString('9F3D476D-C118-4544-8365-64846904B48F'), hp: UUID.fromString('9F3D476D-C118-4544-8365-64846904B490') },
        LEGS:  { arm: UUID.fromString('D8499B04-0E66-4726-AB29-64469D734E0D'), tgh: UUID.fromString('D8499B04-0E66-4726-AB29-64469D734E0E'), hp: UUID.fromString('D8499B04-0E66-4726-AB29-64469D734E0F') },
        FEET:  { arm: UUID.fromString('845DB27C-C624-495F-8C9F-6020A9A58B6B'), tgh: UUID.fromString('845DB27C-C624-495F-8C9F-6020A9A58B6C'), hp: UUID.fromString('845DB27C-C624-495F-8C9F-6020A9A58B6D') }
    };

    // itemId -> [slot, armor, toughness, maxHpBonusOrNull]
    const OVERRIDES = {
        // Basic: Leather (5/0), Chainmail (8/0), Iron (10/0)
        'minecraft:leather_helmet':     ['HEAD',  1.0, 0.0, null],
        'minecraft:leather_chestplate': ['CHEST', 2.0, 0.0, null],
        'minecraft:leather_leggings':   ['LEGS',  1.0, 0.0, null],
        'minecraft:leather_boots':      ['FEET',  1.0, 0.0, null],

        'minecraft:chainmail_helmet':     ['HEAD',  2.0, 0.0, null],
        'minecraft:chainmail_chestplate': ['CHEST', 3.0, 0.0, null],
        'minecraft:chainmail_leggings':   ['LEGS',  2.0, 0.0, null],
        'minecraft:chainmail_boots':      ['FEET',  1.0, 0.0, null],

        'minecraft:iron_helmet':     ['HEAD',  2.0, 0.0, null],
        'minecraft:iron_chestplate': ['CHEST', 4.0, 0.0, null],
        'minecraft:iron_leggings':   ['LEGS',  3.0, 0.0, null],
        'minecraft:iron_boots':      ['FEET',  1.0, 0.0, null],

        // Tanker Branch: Golden (10/4) -> Emerald (15/10) -> Diamond (15/15) -> Netherite (25/20)
        'minecraft:golden_helmet':     ['HEAD',  2.0, 1.0, null],
        'minecraft:golden_chestplate': ['CHEST', 4.0, 1.0, null],
        'minecraft:golden_leggings':   ['LEGS',  3.0, 1.0, null],
        'minecraft:golden_boots':      ['FEET',  1.0, 1.0, null],

        'kubejs:emerald_helmet':     ['HEAD',  3.0, 2.5, null],
        'kubejs:emerald_chestplate': ['CHEST', 5.0, 2.5, null],
        'kubejs:emerald_leggings':   ['LEGS',  5.0, 2.5, null],
        'kubejs:emerald_boots':      ['FEET',  2.0, 2.5, null],

        'minecraft:diamond_helmet':     ['HEAD',  3.0, 3.75, null],
        'minecraft:diamond_chestplate': ['CHEST', 5.0, 3.75, null],
        'minecraft:diamond_leggings':   ['LEGS',  5.0, 3.75, null],
        'minecraft:diamond_boots':      ['FEET',  2.0, 3.75, null],

        'minecraft:netherite_helmet':     ['HEAD',  5.0, 5.0, null],
        'minecraft:netherite_chestplate': ['CHEST', 8.0, 5.0, null],
        'minecraft:netherite_leggings':   ['LEGS',  7.0, 5.0, null],
        'minecraft:netherite_boots':      ['FEET',  5.0, 5.0, null],

        // Endgame Tank: RuinFighter (40/30) & DuskFire (40/30)
        'efn:ruinfighter_helmet':     ['HEAD',  8.0, 7.5, null],
        'efn:ruinfighter_chestplate': ['CHEST', 12.0, 7.5, null],
        'efn:ruinfighter_leggings':   ['LEGS',  12.0, 7.5, null],
        'efn:ruinfighter_boots':      ['FEET',  8.0, 7.5, null],

        'efn:duskfire_helmet':     ['HEAD',  8.0, 7.5, null],
        'efn:duskfire_chestplate': ['CHEST', 12.0, 7.5, null],
        'efn:duskfire_leggings':   ['LEGS',  12.0, 7.5, null],
        'efn:duskfire_boots':      ['FEET',  8.0, 7.5, null],

        // Special Branch: Essence Wither (20/20) & Aquaculture Neptunium (20/20)
        'essence:wither_helmet':     ['HEAD',  4.0, 5.0, null],
        'essence:wither_chestplate': ['CHEST', 6.0, 5.0, null],
        'essence:wither_leggings':   ['LEGS',  6.0, 5.0, null],
        'essence:wither_boots':      ['FEET',  4.0, 5.0, null],

        'aquaculture:neptunium_helmet':     ['HEAD',  4.0, 5.0, null],
        'aquaculture:neptunium_chestplate': ['CHEST', 6.0, 5.0, null],
        'aquaculture:neptunium_leggings':   ['LEGS',  6.0, 5.0, null],
        'aquaculture:neptunium_boots':      ['FEET',  4.0, 5.0, null],

        // WoM Health Branch: Golden (10/0,+10) -> Emerald (10/10,+15) -> Diamond (15/10,+20) -> Netherite (20/10,+40) -> Phantom (20/20,+50)
        'wom:golden_monocle':  ['HEAD',  2.0, 0.0, 2.5],
        'wom:golden_kit':      ['CHEST', 3.0, 0.0, 2.5],
        'wom:golden_chrono':   ['LEGS',  3.0, 0.0, 2.5],
        'wom:golden_mokassin': ['FEET',  2.0, 0.0, 2.5],

        'wom:emerald_earrings':      ['HEAD',  2.0, 2.5, 3.5],
        'wom:emerald_chakra':        ['CHEST', 3.0, 2.5, 4.0],
        'wom:emerald_tasset':        ['LEGS',  3.0, 2.5, 4.0],
        'wom:emerald_anklebracelet': ['FEET',  2.0, 2.5, 3.5],

        'wom:diamond_crown':         ['HEAD',  3.0, 2.5, 5.0],
        'wom:diamond_armbracelet':   ['CHEST', 5.0, 2.5, 5.0],
        'wom:diamond_legtopseal':    ['LEGS',  5.0, 2.5, 5.0],
        'wom:diamond_legbottomseal': ['FEET',  2.0, 2.5, 5.0],

        'wom:netherite_mask':    ['HEAD',  4.0, 2.5, 10.0],
        'wom:netherite_chains':  ['CHEST', 6.0, 2.5, 10.0],
        'wom:netherite_belt':    ['LEGS',  6.0, 2.5, 10.0],
        'wom:netherite_manicle': ['FEET',  4.0, 2.5, 10.0],

        'kubejs:phantom_helmet':     ['HEAD',  4.0, 5.0, 12.5],
        'kubejs:phantom_chestplate': ['CHEST', 6.0, 5.0, 12.5],
        'kubejs:phantom_leggings':   ['LEGS',  6.0, 5.0, 12.5],
        'kubejs:phantom_boots':      ['FEET',  4.0, 5.0, 12.5]
    };

    ForgeEvents.onEvent('net.minecraftforge.event.ItemAttributeModifierEvent', event => {
        try {
            let key = ForgeRegistries.ITEMS.getKey(event.itemStack.item);
            if (!key) return;
            let cfg = OVERRIDES[String(key)];
            if (!cfg) return;
            let slotName = cfg[0];
            if (event.slotType != EquipmentSlot[slotName]) return;

            let uuids = SLOT_UUIDS[slotName];
            event.removeAttribute(Attributes.ARMOR);
            event.removeAttribute(Attributes.ARMOR_TOUGHNESS);
            event.addModifier(
                Attributes.ARMOR,
                new AttributeModifier(uuids.arm, 'Armor modifier', cfg[1], Operation.ADDITION)
            );
            event.addModifier(
                Attributes.ARMOR_TOUGHNESS,
                new AttributeModifier(uuids.tgh, 'Armor toughness', cfg[2], Operation.ADDITION)
            );
            if (cfg[3] !== null) {
                event.removeAttribute(Attributes.MAX_HEALTH);
                event.addModifier(
                    Attributes.MAX_HEALTH,
                    new AttributeModifier(uuids.hp, 'Armor health bonus', cfg[3], Operation.ADDITION)
                );
            }
        } catch (err) {
            console.error('[ModArmorRebalance] Error: ' + err);
        }
    });
})();
