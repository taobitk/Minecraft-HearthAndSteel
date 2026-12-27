// server_scripts/epicfight/recipes/recycle_skillbooks.js
// -----------------------------------------------------------------
// Cơ chế Tái Chế Sách Kỹ Năng (Re-roll) qua vật phẩm trung gian:
//   2 Cuốn Sách Kỹ Năng bất kỳ -> 1 Sách Kỹ Năng Niêm Phong (kubejs:sealed_skill_book)
//   Chuột phải mở niêm phong -> nhận 1 Sách Kỹ Năng Ngẫu Nhiên (T1-T3, 48 kỹ năng)
// Không còn hiện xem trước kết quả trong ô output bàn chế tạo!
// -----------------------------------------------------------------

const RECYCLE_VALID_SKILLS = [
    // Bậc 1 (12 kỹ năng Né & Thủ cơ bản)
    'epicfight:roll', 'epicfight:step', 'epicfight:guard', 'efn:efn_step',
    'cdmoveset:bstep', 'cdmoveset:yamato_step', 'cdmoveset:wolf_dodge',
    'wom:dodge_master', 'wom:precise_roll', 'wom:punishment_kick', 'wom:bull_charge', 'wom:time_travel',

    // Bậc 2 (9 kỹ năng Parry, Giảm công & Nội tại)
    'epicfight:impact_guard', 'epicfight:parrying', 'epicfight:adaptive_skin', 'epicfight:death_harvest',
    'wom:buster_parade', 'wom:perfect_bulwark', 'wom:arrow_tenacity',
    'wom:back_and_forth', 'wom:shooting_style',

    // Bậc 3 (27 kỹ năng Chiến đấu & Trảm kích tầm trung)
    'epicfight:catharsis', 'wom:adrenaline', 'wom:pain_anticipation', 'wom:avatar_of_might',
    'epicfight:berserker', 'epicfight:bonebreaker', 'epicfight:emergency_escape', 'epicfight:endurance',
    'epicfightx:combat_mastery_i', 'epicfightx:combat_mastery_ii',
    'efn:efn_dodge', 'efn:efn_parry', 'efn:parry_master', 'efn:precise_parry',
    'efn:zansetsu', 'efn:judgementcutend', 'efn:mortal_blade',
    'cdmoveset:bloodwolf', 'cdmoveset:fatalfalsh',
    'wom:counter_attack', 'wom:shulker_cloak', 'wom:soul_protection', 'wom:vengeful_parry',
    'wom:aqua_maneuvre', 'wom:natural_sprinter', 'wom:spider_techniques', 'epicfight:technician'
];

ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Ghép 2 sách kỹ năng bất kỳ -> Sách Kỹ Năng Niêm Phong (ẩn kết quả random)
    event.shapeless('kubejs:sealed_skill_book', [
        'epicfight:skillbook',
        'epicfight:skillbook'
    ]).modifyResult((grid, result) => {
        let inputSkills = [];
        try {
            for (let i = 0; i < grid.width * grid.height; i++) {
                let item = grid.get(i);
                if (item && item.id === 'epicfight:skillbook' && item.nbt && item.nbt.skill) {
                    let s = String(item.nbt.skill);
                    if (!inputSkills.includes(s)) inputSkills.push(s);
                }
            }
        } catch (e) { }

        if (inputSkills.length > 0) {
            return Item.of('kubejs:sealed_skill_book', { exclude: inputSkills });
        }
        return Item.of('kubejs:sealed_skill_book');
    }).id('kubejs:recycle_skillbooks_to_sealed');
});

ItemEvents.rightClicked('kubejs:sealed_skill_book', event => {
    let player = event.player;
    let stack = event.item;
    if (!player || event.level.isClientSide()) return;

    let excluded = [];
    try {
        if (stack.nbt && stack.nbt.exclude) {
            let list = stack.nbt.exclude;
            for (let i = 0; i < list.length; i++) {
                excluded.push(String(list[i]));
            }
        }
    } catch (e) { }

    let pool = RECYCLE_VALID_SKILLS.filter(s => !excluded.includes(s));
    if (pool.length === 0) pool = RECYCLE_VALID_SKILLS;

    let chosen = pool[Math.floor(Math.random() * pool.length)];
    if (!player.isCreative()) {
        stack.shrink(1);
    }

    let book = Item.of('epicfight:skillbook', `{skill:"${chosen}"}`);
    player.give(book);
    player.playSound('minecraft:item.book.page_turn', 1.0, 1.0);
    player.playSound('minecraft:entity.experience_orb.pickup', 0.6, 1.2);
    player.displayClientMessage(Text.of('§b✦ Mở niêm phong nhận được: §f' + chosen), true);
    event.cancel();
});
