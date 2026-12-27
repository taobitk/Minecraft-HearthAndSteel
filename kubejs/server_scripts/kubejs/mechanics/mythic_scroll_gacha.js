// server_scripts/kubejs/mechanics/mythic_scroll_gacha.js
// -----------------------------------------------------------------
// Cơ chế Gacha mở khoá Recipe Stages cho Cổ Thư Thần Binh (kubejs:mythic_scroll)
// Quản lý trọn vẹn các vũ khí Nhóm 2 (T5 Chuẩn), tách riêng khỏi ancient_scroll.
// -----------------------------------------------------------------

const MYTHIC_RECIPE_STAGES = [
    { id: 'stage_craft_t5_crescent_moon', name: 'Crescent Moon', desc: 'EFN - Thương Trăng Khuyết (T5)' },
    { id: 'stage_craft_t5_meen_spear', name: 'Meen Spear', desc: 'EFN - Trường Thương Meen (T5)' },
    { id: 'stage_craft_t5_broadblade', name: 'Broadblade', desc: 'EFN - Trọng Đao Broadblade (T5)' },
    { id: 'stage_craft_t5_solar', name: 'Solar', desc: 'WoM - Thái Dương Kiếm (T5)' },
    { id: 'stage_craft_t5_napoleon', name: 'Napoleon', desc: 'WoM - Pháo Kiếm Napoleon (T5)' },
    { id: 'stage_craft_t5_iudex_gundyr_halberd', name: 'Iudex Gundyr Halberd', desc: 'DawnDay - Trường Kích Gundyr (T5)' },
    { id: 'stage_craft_t5_refm_upgrades', name: 'Refm Endgame Rapiers', desc: 'Enderite / Oceanite / Witherite Rapier (T5)' },
    { id: 'stage_craft_t5_epic_mobs_endgame', name: 'Epic Mobs T5', desc: 'Pendragon Sword (T5)' },
    { id: 'stage_craft_t5_wom_cursed', name: 'WoM Cursed Blades', desc: 'Ruine & Evil Tachi (T5)' },
    { id: 'stage_craft_t5_wom_abyss', name: 'WoM Abyss Greatswords', desc: 'Blackstar & Tormented Mind (T5)' },
    { id: 'stage_craft_t5_moonless', name: 'Moonless', desc: 'WoM - Nguyệt Ảnh Kiếm (T5)' }
];

ItemEvents.rightClicked('kubejs:mythic_scroll', event => {
    let player = event.player;
    if (event.hand != 'MAIN_HAND') return;

    let unlearned = MYTHIC_RECIPE_STAGES.filter(s => !player.stages.has(s.id));

    if (unlearned.length === 0) {
        player.tell(Text.of(`§6[Cổ Thư Thần Binh] §cBạn đã lĩnh hội toàn bộ ${MYTHIC_RECIPE_STAGES.length}/${MYTHIC_RECIPE_STAGES.length} công thức Thần Binh (T5)!`));
        player.tell(Text.of('§7Không thể sử dụng thêm cổ thư này.'));
        player.playSound('minecraft:block.chest.locked', 1.0, 1.2);
        return;
    }

    let chosenIndex = Math.floor(Math.random() * unlearned.length);
    let chosen = unlearned[chosenIndex];

    if (event.level.isClientSide()) return;
    try {
        const GameStageHelper = Java.loadClass('net.darkhax.gamestages.GameStageHelper');
        GameStageHelper.addStage(player, chosen.id);
        GameStageHelper.syncPlayer(player);
    } catch (e) {
        event.server.runCommandSilent(`gamestage add ${player.name.string} ${chosen.id}`);
    }
    player.stages.add(chosen.id);

    event.item.count--;
    player.addItemCooldown('kubejs:mythic_scroll', 20);
    player.playSound('minecraft:ui.toast.challenge_complete', 1.0, 0.7);

    let learnedCount = MYTHIC_RECIPE_STAGES.length - unlearned.length + 1;
    player.tell(Text.of('§6══════════════════════════════════════════════'));
    player.tell(Text.of('§6✦ [Cổ Thư Thần Binh] §aLĩnh hội thành công bí thuật T5:'));
    player.tell(Text.of(`   §f» §e§l${chosen.name} §7[${chosen.desc}]`));
    player.tell(Text.of(`§7Tiến độ T5: §f${learnedCount}§7/§e${MYTHIC_RECIPE_STAGES.length} Công thức §a(${Math.round((learnedCount / MYTHIC_RECIPE_STAGES.length) * 100)}%)`));
    player.tell(Text.of('§6══════════════════════════════════════════════'));
});
