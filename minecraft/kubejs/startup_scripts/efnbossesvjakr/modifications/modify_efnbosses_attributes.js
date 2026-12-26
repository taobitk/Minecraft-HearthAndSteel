// startup_scripts/efnbossesvjakr/modifications/modify_efnbosses_attributes.js
// -----------------------------------------------------------------
// Smooths out inflated armor (60-98 -> 30-45) and low HP (250-660 -> 900-1800)
// for efnbossesvjakr bosses while keeping their original aggressive DPS/combos.
// -----------------------------------------------------------------

EntityJSEvents.attributes(event => {
    const setStats = (id, hp, armor) => {
        event.modify(id, builder => {
            builder.add('minecraft:generic.max_health', hp);
            builder.add('minecraft:generic.armor', armor);
        });
    };

    // High tier (DPS 80-138 / Final Phases)
    setStats('efnbossesvjakr:sung_jinwoo_la_phase_2', 1800.0, 45.0);
    setStats('efnbossesvjakr:raidenphase_3', 1600.0, 45.0);
    setStats('efnbossesvjakr:raidenphase_3la', 1600.0, 45.0);
    setStats('efnbossesvjakr:jetstream_samla', 1600.0, 45.0);

    // Strong tier
    setStats('efnbossesvjakr:jetstreamsam', 1400.0, 40.0);
    setStats('efnbossesvjakr:vergil_la', 1400.0, 40.0);
    setStats('efnbossesvjakr:the_knave_la', 1400.0, 40.0);
    setStats('efnbossesvjakr:raidenphase_1', 1400.0, 40.0);

    // Mid tier (secondary phases & balanced bosses)
    setStats('efnbossesvjakr:vergil_weaker', 1100.0, 35.0);
    setStats('efnbossesvjakr:sung_jinwoo_phase_2', 1100.0, 35.0);
    setStats('efnbossesvjakr:the_knave', 1100.0, 35.0);
    setStats('efnbossesvjakr:raidenphase_2', 1100.0, 35.0);
    setStats('efnbossesvjakr:kratos_la', 1100.0, 35.0);

    // Entry / Light phase tier
    setStats('efnbossesvjakr:sekiro', 900.0, 35.0);
    setStats('efnbossesvjakr:sung_jinwoo_phase1', 900.0, 35.0);
    setStats('efnbossesvjakr:souloftheabyss', 900.0, 35.0);

    // Mini-boss guards
    setStats('efnbossesvjakr:captain_vangaurd', 150.0, 30.0);
    setStats('efnbossesvjakr:thevanguardblackhand', 100.0, 30.0);
});
