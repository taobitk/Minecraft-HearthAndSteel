// startup_scripts/common/modifications/modify_godtier_weapons.js
// -----------------------------------------------------------------
// Overrides base Attack Damage & Attack Speed for buffed God-tier weapons.
// Uses ItemEvents.modification for standard items (subtracting 1 fist base
// so tooltip total = 15), and Forge ItemAttributeModifierEvent for
// wom:antitheus & wom:satsujin (which ignore ItemEvents.modification).
// EpicFight capability stats (AN, MS, IMP) live in kubejs/data/*/capabilities/weapons/*.json
// -----------------------------------------------------------------

ItemEvents.modification(event => {
    event.modify('efn:crimson_moon', item => {
        item.attackDamage = 14; // +1 base fist = 15 total
    });

    event.modify('efn:yamato_dmc_in_sheath', item => {
        item.attackDamage = 14; // +1 base fist = 15 total
    });

    event.modify('efn:yamato_dmc4_in_sheath', item => {
        item.attackDamage = 14; // +1 base fist = 15 total
    });
});

; (function () {
    const EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
    const Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');
    const UUID = Java.loadClass('java.util.UUID');
    const ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');

    const DMG_UUID = UUID.fromString('CB3F55D3-645C-4F38-A497-9C13A33DB5CF');
    const SPD_UUID = UUID.fromString('FA233E1C-4180-4865-B01B-BCCE9785ACA3');

    const DMG_OVERRIDES = {
        'wom:antitheus': 14.0,
        'wom:satsujin': 14.0,
        'cdmoveset:yamato': 12.0,
        'epicfight_dd:athena': 13.0,
        'epicfight_awaken:darknight_pursuiters': 12.0,
        'epicfight_awaken:rage_of_flame': 12.0,
        'epicfight_awaken:will_of_king': 12.0,
        'epicfight_awaken:blood_blade': 12.0,
        'epic_mobs:incrision': 12.0,
        'epic_mobs:the_gun': 11.0,
        // WoM full weapon rebalance (total = value + 1)
        'wom:gesetz': 11.0,          // 12 total
        'wom:nova': 11.0,            // 12 total
        'wom:agony': 12.0,           // 13 total
        'wom:herrscher': 13.0,       // 14 total
        'wom:jabberwocky': 11.0,     // 12 total
        'wom:ender_blaster': 11.0,   // 12 total
        'wom:moonless': 15.0,        // 16 total (promoted to T5)
        'wom:napoleon': 15.0,        // 16 total
        'wom:orbit': 14.0,           // 15 total
        'wom:blackstar': 16.0,       // 17 total
        'wom:solar': 17.0,           // 18 total
        'wom:tormented_mind': 17.0,  // 18 total
        // T5 floor raised to 15+ total (value = total - 1)
        'wom:ruine': 14.0,                    // 15 total
        'wom:evil_tachi': 14.0,               // 15 total
        'efn:crescent_moon': 15.0,            // 16 total
        'efn:exsiliumgladius': 14.0,          // 15 total
        'efn:meen_spear': 14.0,               // 15 total
        'efn:broadblade': 16.0,               // 17 total
        'essence:withered_greataxe': 15.0,    // 16 total
        'epicfight_dd:iudex_gundyr_halberd': 15.0, // 16 total
        'epicfight_dd:sanguineus': 14.0,      // 15 total
        'epic_mobs:pendragon_sword': 14.0,    // 15 total
        'epic_mobs:frost_reaver': 14.0,       // 15 total
        'refm:enderite_rapier': 14.0,         // 15 total
        'refm:oceanite_rapier': 14.0,         // 15 total
        'refm:witherite_rapier': 14.0         // 15 total
    };

    const SPD_OVERRIDES = {
        'wom:antitheus': -1.5,            // 4.0 - 1.5 = 2.5 total
        'essence:withered_greataxe': -2.4, // 1.60 total
        // Slow WoM weapons lifted to 1.60 - 1.80
        'wom:gesetz': -2.4,               // 1.60 total
        'wom:napoleon': -2.35,            // 1.65 total
        'wom:blackstar': -2.35,           // 1.65 total
        'wom:solar': -2.4,                // 1.60 total
        'wom:tormented_mind': -2.35,      // 1.65 total
        'wom:ruine': -2.2,                // 1.80 total
        'wom:evil_tachi': -2.2,           // 1.80 total (was 1.20!)
        // Slow T5 weapons lifted to 1.60
        'efn:crescent_moon': -2.4,        // 1.60 total
        'efn:meen_spear': -2.4,           // 1.60 total
        'efn:broadblade': -2.4,           // 1.60 total
        'epicfight_dd:iudex_gundyr_halberd': -2.4, // 1.60 total
        'epic_mobs:pendragon_sword': -2.4, // 1.60 total
        // Requested T4 speed tweaks
        'epic_mobs:emerald_hammer': -2.4, // 1.60 total
        'epicfightx:great_tachi': -2.4    // 1.60 total
    };

    ForgeEvents.onEvent('net.minecraftforge.event.ItemAttributeModifierEvent', event => {
        try {
            if (event.slotType != EquipmentSlot.MAINHAND) return;
            let key = ForgeRegistries.ITEMS.getKey(event.itemStack.item);
            if (!key) return;
            let id = String(key);

            if (Object.prototype.hasOwnProperty.call(DMG_OVERRIDES, id)) {
                event.removeAttribute(Attributes.ATTACK_DAMAGE);
                event.addModifier(
                    Attributes.ATTACK_DAMAGE,
                    new AttributeModifier(DMG_UUID, 'Weapon modifier', DMG_OVERRIDES[id], Operation.ADDITION)
                );
            }
            if (Object.prototype.hasOwnProperty.call(SPD_OVERRIDES, id)) {
                event.removeAttribute(Attributes.ATTACK_SPEED);
                event.addModifier(
                    Attributes.ATTACK_SPEED,
                    new AttributeModifier(SPD_UUID, 'Weapon modifier', SPD_OVERRIDES[id], Operation.ADDITION)
                );
            } else if (id.startsWith('wom:') || id.startsWith('epicfight_awaken:') || id.startsWith('efn:') || id.startsWith('epic_mobs:') || id.startsWith('epicfightx:')) {
                // Safe floor: lift any slow T4/T5/WoM/endgame weapon up to at least 1.60 speed (never nerf fast ones!)
                let mods = event.getModifiers().get(Attributes.ATTACK_SPEED);
                if (mods && !mods.isEmpty()) {
                    let sum = 0.0;
                    mods.forEach(m => {
                        if (m.operation == Operation.ADDITION) sum += m.amount;
                    });
                    if (4.0 + sum < 1.60) {
                        event.removeAttribute(Attributes.ATTACK_SPEED);
                        event.addModifier(
                            Attributes.ATTACK_SPEED,
                            new AttributeModifier(SPD_UUID, 'Weapon modifier', -2.4, Operation.ADDITION)
                        );
                    }
                }
            }
        } catch (err) {
            console.error('[GodTierAttr] Error on ItemAttributeModifierEvent: ' + err);
        }
    });
})();
