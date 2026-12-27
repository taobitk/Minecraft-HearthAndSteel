// server_scripts/kubejs/mechanics/common_scroll_gacha.js
// -----------------------------------------------------------------
// Cơ chế Gacha mở khóa Recipe Stages cho Bí Kíp Thợ Rèn (kubejs:common_scroll)
// Quản lý trọn vẹn 10 DÒNG VŨ KHÍ Sơ Cấp (Rank 1 - 5)
// (Bokken và Glove được mở mặc định cho người chơi ngay từ đầu game)
// Quy tắc: Lĩnh hội theo Dòng Vũ Khí (Weapon Family), 100% không trùng lặp!
// -----------------------------------------------------------------

const COMMON_RECIPE_STAGES = [
    { id: 'stage_craft_epicfight_dagger', name: 'Daggers', desc: 'Toàn bộ Dao Găm (Wood -> Netherite)' },
    { id: 'stage_craft_epicfight_uchigatana', name: 'Uchigatana', desc: 'Kiếm Nhật Uchigatana' },
    { id: 'stage_craft_cdmoveset_crimson_fang', name: 'Crimson Fang', desc: 'Đại Đao Huyết Nha' },
    { id: 'stage_craft_cdmoveset_enhanced_sword', name: 'Enhanced Swords', desc: 'Toàn bộ Kiếm Cường Hóa (Wood -> Netherite)' },
    { id: 'stage_craft_minecraft_sword', name: 'Swords', desc: 'Toàn bộ Kiếm Cơ Bản (Wood -> Netherite)' },
    { id: 'stage_craft_minecraft_trident', name: 'Trident', desc: 'Đinh Ba' },
    { id: 'stage_craft_simplyswords_sai', name: 'Sai', desc: 'Đoản Kiếm Sai (Iron, Diamond, Netherite)' },
    { id: 'stage_craft_prefab_swift_blade', name: 'Swift Blades', desc: 'Toàn bộ Liêm Kiếm (Wood -> Netherite)' },
    { id: 'stage_craft_epic_mobs_mutant_claw', name: 'Mutant Claw', desc: 'Móng Vuốt Biến Dị' },
    { id: 'stage_craft_epic_mobs_radiant_mace', name: 'Radiant Mace', desc: 'Chùy Quang Huy' }
];

ItemEvents.rightClicked('kubejs:common_scroll', event => {
    let player = event.player;
    if (event.hand != 'MAIN_HAND') return;

    // 1. Lọc danh sách dòng vũ khí người chơi CHƯA học
    let unlearned = COMMON_RECIPE_STAGES.filter(s => !player.stages.has(s.id));

    // 2. Nếu đã lĩnh hội toàn bộ -> Hoàn trả, không tiêu thụ cuộn giấy
    if (unlearned.length === 0) {
        player.tell(Text.of(`§e[Bí Kíp Thợ Rèn] §cBạn đã lĩnh hội toàn bộ ${COMMON_RECIPE_STAGES.length}/${COMMON_RECIPE_STAGES.length} dòng vũ khí Sơ Cấp (Rank 1 - 5)!`));
        player.tell(Text.of('§7Không thể sử dụng thêm bí kíp này.'));
        player.playSound('minecraft:block.chest.locked', 1.0, 1.2);
        return;
    }

    // 3. Chọn ngẫu nhiên 1 dòng vũ khí trong số chưa học (100% không trùng lặp)
    let chosenIndex = Math.floor(Math.random() * unlearned.length);
    let chosen = unlearned[chosenIndex];

    // 4. Mở khóa Stage trực tiếp qua GameStageHelper (không phụ thuộc quyền OP, bắn packet sync thẳng về Client & JEI)
    if (event.level.isClientSide()) return;
    try {
        const GameStageHelper = Java.loadClass('net.darkhax.gamestages.GameStageHelper');
        GameStageHelper.addStage(player, chosen.id);
        GameStageHelper.syncPlayer(player);
    } catch (e) {
        event.server.runCommandSilent(`gamestage add ${player.name.string} ${chosen.id}`);
    }
    player.stages.add(chosen.id);

    // 5. Tiêu thụ 1 cuộn giấy & đặt hồi chiêu 1s (tránh spam / click nhầm)
    event.item.count--;
    player.addItemCooldown('kubejs:common_scroll', 20);

    // 6. Hiệu ứng âm thanh & Thông báo giao diện
    player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 1.0);

    let learnedCount = COMMON_RECIPE_STAGES.length - unlearned.length + 1;
    player.tell(Text.of('§6══════════════════════════════════════════════'));
    player.tell(Text.of('§e✨ [Bí Kíp Thợ Rèn] §aLĩnh hội thành công bí thuật rèn đúc:'));
    player.tell(Text.of(`   §f» §b§l${chosen.name} §7[${chosen.desc}]`));
    player.tell(Text.of(`§7Tiến độ Sơ Cấp: §f${learnedCount}§7/§e${COMMON_RECIPE_STAGES.length} Dòng Vũ Khí §a(${Math.round((learnedCount / COMMON_RECIPE_STAGES.length) * 100)}%)`));
    player.tell(Text.of('§6══════════════════════════════════════════════'));
});

PlayerEvents.loggedIn(event => {
    try {
        const GameStageHelper = Java.loadClass('net.darkhax.gamestages.GameStageHelper');
        GameStageHelper.syncPlayer(event.player);
    } catch (e) { }
});
