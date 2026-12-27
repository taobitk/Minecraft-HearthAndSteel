// server_scripts/kubejs/mechanics/ancient_scroll_gacha.js
// -----------------------------------------------------------------
// Cơ chế Gacha mở khóa Recipe Stages cho Cổ Thư Rèn Đúc (kubejs:ancient_scroll)
// Quản lý trọn vẹn 35 DÒNG VŨ KHÍ Cổ Đại / Trung Cấp (Rank 6 - 10)
// Quy tắc: Lĩnh hội theo Dòng Vũ Khí (Weapon Family), 100% không trùng lặp!
// -----------------------------------------------------------------

const ANCIENT_RECIPE_STAGES = [
    {
        "id": "stage_craft_cdmoveset_enhanced_greatsword",
        "name": "Enhanced Greatsword",
        "desc": "Đại Kiếm Cường Hóa (Rank 6 - 6 bậc)"
    },
    {
        "id": "stage_craft_cdmoveset_enhanced_longsword",
        "name": "Enhanced Longsword",
        "desc": "Trường Kiếm Cường Hóa (Rank 8 - 6 bậc)"
    },
    {
        "id": "stage_craft_cdmoveset_enhanced_spear",
        "name": "Enhanced Spear",
        "desc": "Trường Thương Cường Hóa (Rank 7 - 6 bậc)"
    },
    {
        "id": "stage_craft_cdmoveset_enhanced_tachi",
        "name": "Enhanced Tachi",
        "desc": "Đại Đao Cường Hóa (Rank 7 - 6 bậc)"
    },
    {
        "id": "stage_craft_efn_feral_claw",
        "name": "Feral Claw",
        "desc": "Vuốt Dã Thú (Rank 10)"
    },
    {
        "id": "stage_craft_epicfight_greatsword",
        "name": "Greatsword",
        "desc": "Trọng Kiếm Epic Fight (Rank 6 - 6 bậc)"
    },
    {
        "id": "stage_craft_epicfight_longsword",
        "name": "Longsword",
        "desc": "Trường Kiếm Epic Fight (Rank 7 - 6 bậc)"
    },
    {
        "id": "stage_craft_epicfight_spear",
        "name": "Spear",
        "desc": "Trường Thương Epic Fight (Rank 6 - 6 bậc)"
    },
    {
        "id": "stage_craft_epicfight_tachi",
        "name": "Tachi",
        "desc": "Đại Đao Epic Fight (Rank 6 - 6 bậc)"
    },
    {
        "id": "stage_craft_epicfightx_eternal_night_scythe",
        "name": "Eternal Night Scythe",
        "desc": "Lưỡi Hái Vĩnh Dạ (Rank 6)"
    },
    {
        "id": "stage_craft_simplyswords_chakram",
        "name": "Chakram",
        "desc": "Nguyệt Luân Chakram (Rank 7 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_claymore",
        "name": "Claymore",
        "desc": "Đại Kiếm Claymore (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_cutlass",
        "name": "Cutlass",
        "desc": "Hải Tặc Đao (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_dormant_relic",
        "name": "Dormant Relic",
        "desc": "Cổ Vật Thức Tỉnh (Rank 8 - 5 món Di Tích)"
    },
    {
        "id": "stage_craft_simplyswords_glaive",
        "name": "Glaive",
        "desc": "Trường Đao Glaive (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_greataxe",
        "name": "Greataxe",
        "desc": "Đại Rìu Chiến (Rank 6 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_greathammer",
        "name": "Greathammer",
        "desc": "Đại Búa Chiến (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_halberd",
        "name": "Halberd",
        "desc": "Trường Kích Halberd (Rank 6 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_katana",
        "name": "Katana",
        "desc": "Kiếm Nhật Katana (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_longsword",
        "name": "Longsword",
        "desc": "Trường Kiếm Simply (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_rapier",
        "name": "Rapier",
        "desc": "Liễu Kiếm Rapier (Rank 7 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_scythe",
        "name": "Scythe",
        "desc": "Tử Thần Hái Scythe (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_spear",
        "name": "Spear",
        "desc": "Thương Simply (Rank 7 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_sword_on_a_stick",
        "name": "Sword on a Stick",
        "desc": "Kiếm Gắn Que (Rank 7)"
    },
    {
        "id": "stage_craft_simplyswords_twinblade",
        "name": "Twinblade",
        "desc": "Song Đầu Kiếm (Rank 9 - 4 bậc)"
    },
    {
        "id": "stage_craft_simplyswords_warglaive",
        "name": "Warglaive",
        "desc": "Chiến Đao Warglaive (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_wom_clawed_gauntlet",
        "name": "Clawed Gauntlet",
        "desc": "Găng Vuốt Quỷ Jabberwocky (Rank 10)"
    },
    {
        "id": "stage_craft_wom_greataxe",
        "name": "Greataxe",
        "desc": "Chiến Phủ WoM (Rank 8 - 4 bậc)"
    },
    {
        "id": "stage_craft_wom_hollow_longsword",
        "name": "Hollow Longsword",
        "desc": "Hư Không Kiếm (Rank 8)"
    },
    {
        "id": "stage_craft_wom_nova",
        "name": "Nova",
        "desc": "Tinh Thể Tân Tinh (Rank 10)"
    },
    {
        "id": "stage_craft_wom_orbit",
        "name": "Orbit",
        "desc": "Quỹ Đạo Luân (Rank 8)"
    },
    {
        "id": "stage_craft_wom_staff",
        "name": "Staff",
        "desc": "Pháp Trượng WoM (Rank 8 - 6 bậc)"
    },
    {
        "id": "stage_craft_epic_mobs_frost_edge",
        "name": "Frost Edge",
        "desc": "Song Kiếm Băng (Rank 8)"
    },
    {
        "id": "stage_craft_epic_mobs_bronzebasher",
        "name": "Bronzebasher",
        "desc": "Chùy Đồng (Rank 8)"
    },
    {
        "id": "stage_craft_efn_t4_weapons",
        "name": "EFN T4 Weapons",
        "desc": "Arc Tachi (T4)"
    },
    {
        "id": "stage_craft_epicfightx_t4_blades",
        "name": "Extra T4 Blades",
        "desc": "Great Tachi & Yoto (T4)"
    },
    {
        "id": "stage_craft_epic_mobs_t4_weapons",
        "name": "Epic Mobs T4 Weapons",
        "desc": "Emerald Hammer (T4)"
    },
    {
        "id": "stage_craft_wom_t4_blades",
        "name": "WoM T4 Blades",
        "desc": "Agony & Herrscher (T4)"
    },
    {
        "id": "stage_craft_wom_t4_heavy",
        "name": "WoM T4 Heavy",
        "desc": "Ender Blaster & Gesetz (T4)"
    },
    {
        "id": "stage_craft_p1nero_mortis",
        "name": "Mortis",
        "desc": "Cung Trọng Kích Mortis (T4)"
    }
];

ItemEvents.rightClicked('kubejs:ancient_scroll', event => {
    let player = event.player;
    if (event.hand != 'MAIN_HAND') return;

    // 1. Lọc danh sách dòng vũ khí người chơi CHƯA học
    let unlearned = ANCIENT_RECIPE_STAGES.filter(s => !player.stages.has(s.id));

    // 2. Nếu đã lĩnh hội toàn bộ -> Hoàn trả, không tiêu thụ cổ thư
    if (unlearned.length === 0) {
        player.tell(Text.of(`§6[Cổ Thư Rèn Đúc] §cBạn đã lĩnh hội toàn bộ ${ANCIENT_RECIPE_STAGES.length}/${ANCIENT_RECIPE_STAGES.length} dòng vũ khí Cao Cấp (Rank 6 - 10)!`));
        player.tell(Text.of('§7Không thể sử dụng thêm cổ thư này.'));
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

    // 5. Tiêu thụ 1 cổ thư & đặt hồi chiêu 1s
    event.item.count--;
    player.addItemCooldown('kubejs:ancient_scroll', 20);

    // 6. Hiệu ứng âm thanh & Thông báo giao diện
    player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 0.8);

    let learnedCount = ANCIENT_RECIPE_STAGES.length - unlearned.length + 1;
    player.tell(Text.of('§5══════════════════════════════════════════════'));
    player.tell(Text.of('§d📜 [Cổ Thư Rèn Đúc] §aLĩnh hội thành công bí thuật rèn đúc Cao Cấp:'));
    player.tell(Text.of(`   §f» §e§l${chosen.name} §7[${chosen.desc}]`));
    player.tell(Text.of(`§7Tiến độ Cao Cấp: §f${learnedCount}§7/§e${ANCIENT_RECIPE_STAGES.length} Dòng Vũ Khí §a(${Math.round((learnedCount / ANCIENT_RECIPE_STAGES.length) * 100)}%)`));
    player.tell(Text.of('§5══════════════════════════════════════════════'));
});
