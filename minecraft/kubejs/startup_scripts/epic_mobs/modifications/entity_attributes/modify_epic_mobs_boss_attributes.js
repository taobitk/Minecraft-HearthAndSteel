// startup_scripts/epic_mobs/modifications/entity_attributes/modify_epic_mobs_boss_attributes.js
// -----------------------------------------------------------------
// Điều chỉnh chỉ số Top 10 Boss & 4 Miniboss mod Epic Mobs chuẩn theo boss.md
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {

    // --- Top 1: Frost Knight Reborn (1,800 HP, Giáp 30, KB 0.8) ---
    // epic_mobs:frost_knight_reborn
    event.modify('epic_mobs:frost_knight_reborn', builder => {
        builder.add('minecraft:generic.max_health', 1800.0);
        builder.add('minecraft:generic.armor', 30.0);
        builder.add('minecraft:generic.attack_damage', 25.0);
        builder.add('minecraft:generic.knockback_resistance', 0.8);
    });

    // --- Top 2: Dragon Huntress: Infernal (1,200 HP, Sát thương 23, Giáp 20) ---
    // epic_mobs:infernal_fight
    event.modify('epic_mobs:infernal_fight', builder => {
        builder.add('minecraft:generic.max_health', 1200.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 23.0);
    });

    // --- Top 3: Frost Marshal: Orion (1,200 HP, Sát thương 25, Giáp 20) ---
    // epic_mobs:frost_marshall_fight
    event.modify('epic_mobs:frost_marshall_fight', builder => {
        builder.add('minecraft:generic.max_health', 1200.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 25.0);
    });

    // --- Top 4: Tech Knight (1,200 HP, Sát thương 27, Giáp 20) ---
    // epic_mobs:tech_knight
    event.modify('epic_mobs:tech_knight', builder => {
        builder.add('minecraft:generic.max_health', 1200.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 27.0);
    });

    // --- Top 5: Hunter Corvus / Black Hat (1,300 HP, Sát thương 15, Giáp 20) ---
    // epic_mobs:black_hat
    event.modify('epic_mobs:black_hat', builder => {
        builder.add('minecraft:generic.max_health', 1300.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
    });

    // --- Top 6: General Phoenix (800 HP, Sát thương 18, Giáp 20) ---
    // epic_mobs:phoenix_fight
    event.modify('epic_mobs:phoenix_fight', builder => {
        builder.add('minecraft:generic.max_health', 800.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 18.0);
    });

    // --- Top 7: Karin (850 HP, Sát thương 14, Giáp 20) ---
    // epic_mobs:karin
    event.modify('epic_mobs:karin', builder => {
        builder.add('minecraft:generic.max_health', 850.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 14.0);
    });

    // --- Top 8: Bronze Champion / Bronzer (800 HP, Sát thương 30, Giáp 20) ---
    // epic_mobs:bronzer
    event.modify('epic_mobs:bronzer', builder => {
        builder.add('minecraft:generic.max_health', 800.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 30.0);
    });

    // --- Top 9: Frost Knight P1 (800 HP, Sát thương 15, Giáp 20) ---
    // epic_mobs:frost_knight
    event.modify('epic_mobs:frost_knight', builder => {
        builder.add('minecraft:generic.max_health', 800.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 15.0);
    });

    // --- Top 10: The Knight (800 HP, Sát thương 22, Giáp 20) ---
    // epic_mobs:the_knight
    event.modify('epic_mobs:the_knight', builder => {
        builder.add('minecraft:generic.max_health', 800.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 22.0);
    });

    // --- 4 Miniboss / Trùm Phụ ---
    // Miniboss: Mutant (250 HP, 14 DMG, 15 Giáp)
    event.modify('epic_mobs:mutant', builder => {
        builder.add('minecraft:generic.max_health', 250.0);
        builder.add('minecraft:generic.armor', 15.0);
        builder.add('minecraft:generic.attack_damage', 14.0);
    });

    // Miniboss: Frostsentinel (200 HP, 20 DMG, 20 Giáp)
    event.modify('epic_mobs:frostsentinel', builder => {
        builder.add('minecraft:generic.max_health', 200.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 20.0);
    });

    // Miniboss: Captain HYPO (250 HP, 25 DMG, 15 Giáp)
    event.modify('epic_mobs:hypo_fight', builder => {
        builder.add('minecraft:generic.max_health', 250.0);
        builder.add('minecraft:generic.armor', 15.0);
        builder.add('minecraft:generic.attack_damage', 25.0);
    });

    // Miniboss: Frost General (250 HP, 12 DMG, 20 Giáp)
    event.modify('epic_mobs:frostgeneral', builder => {
        builder.add('minecraft:generic.max_health', 250.0);
        builder.add('minecraft:generic.armor', 20.0);
        builder.add('minecraft:generic.attack_damage', 12.0);
    });

});
