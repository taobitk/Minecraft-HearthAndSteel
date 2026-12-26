// startup_scripts/fantasy_armor/modify_fantasy_armor_tiers.js
// -----------------------------------------------------------------
// Dynamically scales ARMOR, ARMOR_TOUGHNESS, epicfight:weight, and
// epicfight:stun_armor on ALL 30 fantasy_armor sets based on NBT
// `fa_tier` (0..5), keeping GeckoLib 3D models, capes, and set bonuses!
// -----------------------------------------------------------------

; (function () {
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    const Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
    const UUID = Java.loadClass('java.util.UUID');
    const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation');
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
    const ArmorItem = Java.loadClass('net.minecraft.world.item.ArmorItem');

    const SLOT_FRACS = { HEAD: 0.20, CHEST: 0.35, LEGS: 0.30, FEET: 0.15 };

    // Total 4-piece stats per fa_tier (matches Tanker curve; +5 = 35/25 so it doesn't eclipse RuinFighter/DuskFire 40/30)
    const TIER_STATS = [
        { arm: 10.0, tgh: 0.0,  w: 45.0, sa: 7.5  }, // +0 (iron equivalent)
        { arm: 10.0, tgh: 4.0,  w: 22.0, sa: 10.0 }, // +1 (gold equivalent)
        { arm: 15.0, tgh: 10.0, w: 50.0, sa: 15.0 }, // +2 (emerald equivalent)
        { arm: 15.0, tgh: 15.0, w: 56.0, sa: 20.0 }, // +3 (diamond equivalent)
        { arm: 25.0, tgh: 20.0, w: 60.0, sa: 20.0 }, // +4 (netherite equivalent)
        { arm: 35.0, tgh: 25.0, w: 64.0, sa: 20.0 }  // +5 (endgame, 367.5 shield)
    ];

    // Exact per-slot armor split so integer sums match cleanly
    const TIER_ARM_SPLIT = [
        { HEAD: 2.0, CHEST: 4.0, LEGS: 3.0, FEET: 1.0 },  // 10
        { HEAD: 2.0, CHEST: 4.0, LEGS: 3.0, FEET: 1.0 },  // 10
        { HEAD: 3.0, CHEST: 5.0, LEGS: 5.0, FEET: 2.0 },  // 15
        { HEAD: 3.0, CHEST: 5.0, LEGS: 5.0, FEET: 2.0 },  // 15
        { HEAD: 5.0, CHEST: 8.0, LEGS: 7.0, FEET: 5.0 },  // 25
        { HEAD: 7.0, CHEST: 11.0, LEGS: 10.0, FEET: 7.0 } // 35
    ];

    const SLOT_UUIDS = {
        HEAD:  { arm: UUID.fromString('6B1D0A10-1111-4000-8000-000000000001'), tgh: UUID.fromString('6B1D0A10-1111-4000-8000-000000000002'), w: UUID.fromString('6B1D0A10-1111-4000-8000-000000000003'), sa: UUID.fromString('6B1D0A10-1111-4000-8000-000000000004') },
        CHEST: { arm: UUID.fromString('6B1D0A10-2222-4000-8000-000000000001'), tgh: UUID.fromString('6B1D0A10-2222-4000-8000-000000000002'), w: UUID.fromString('6B1D0A10-2222-4000-8000-000000000003'), sa: UUID.fromString('6B1D0A10-2222-4000-8000-000000000004') },
        LEGS:  { arm: UUID.fromString('6B1D0A10-3333-4000-8000-000000000001'), tgh: UUID.fromString('6B1D0A10-3333-4000-8000-000000000002'), w: UUID.fromString('6B1D0A10-3333-4000-8000-000000000003'), sa: UUID.fromString('6B1D0A10-3333-4000-8000-000000000004') },
        FEET:  { arm: UUID.fromString('6B1D0A10-4444-4000-8000-000000000001'), tgh: UUID.fromString('6B1D0A10-4444-4000-8000-000000000002'), w: UUID.fromString('6B1D0A10-4444-4000-8000-000000000003'), sa: UUID.fromString('6B1D0A10-4444-4000-8000-000000000004') }
    };

    const EF_WEIGHT_ATTR = () => ForgeRegistries.ATTRIBUTES.getValue(new ResourceLocation('epicfight:weight'));
    const EF_STUN_ATTR = () => ForgeRegistries.ATTRIBUTES.getValue(new ResourceLocation('epicfight:stun_armor'));

    ForgeEvents.onEvent('net.minecraftforge.event.ItemAttributeModifierEvent', event => {
        try {
            let item = event.itemStack.item;
            if (!(item instanceof ArmorItem)) return;
            let key = ForgeRegistries.ITEMS.getKey(item);
            if (!key || String(key.getNamespace()) !== 'fantasy_armor') return;

            let slotType = event.slotType;
            if (item.getEquipmentSlot() != slotType) return;
            let slotName = String(slotType.name());
            let uuids = SLOT_UUIDS[slotName];
            if (!uuids) return;

            let tier = 0;
            let tag = event.itemStack.nbt;
            if (tag && tag.contains('fa_tier')) {
                tier = tag.getInt('fa_tier');
            }
            if (tier < 0) tier = 0;
            if (tier > 5) tier = 5;

            let st = TIER_STATS[tier];
            let armVal = TIER_ARM_SPLIT[tier][slotName];
            let tghVal = st.tgh * 0.25;
            let frac = SLOT_FRACS[slotName];

            event.removeAttribute(Attributes.ARMOR);
            event.removeAttribute(Attributes.ARMOR_TOUGHNESS);
            event.addModifier(Attributes.ARMOR, new AttributeModifier(uuids.arm, 'FA Tier Armor', armVal, Operation.ADDITION));
            if (tghVal > 0) {
                event.addModifier(Attributes.ARMOR_TOUGHNESS, new AttributeModifier(uuids.tgh, 'FA Tier Toughness', tghVal, Operation.ADDITION));
            }

            let wAttr = EF_WEIGHT_ATTR();
            if (wAttr) {
                event.removeAttribute(wAttr);
                event.addModifier(wAttr, new AttributeModifier(uuids.w, 'FA Tier Weight', st.w * frac, Operation.ADDITION));
            }
            let saAttr = EF_STUN_ATTR();
            if (saAttr) {
                event.removeAttribute(saAttr);
                event.addModifier(saAttr, new AttributeModifier(uuids.sa, 'FA Tier Stun Armor', st.sa * frac, Operation.ADDITION));
            }
        } catch (err) {
            console.error('[FantasyArmorTiers] Error: ' + err);
        }
    });
})();
