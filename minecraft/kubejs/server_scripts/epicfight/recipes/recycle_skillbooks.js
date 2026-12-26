// server_scripts/epicfight/recipes/recycle_skillbooks.js
// -----------------------------------------------------------------
// Cơ chế Tái Chế Sách Kỹ Năng (Re-roll):
// 2 Cuốn Sách Kỹ Năng bất kỳ trên bàn chế tạo -> 1 Cuốn Sách Kỹ Năng Mới Ngẫu Nhiên
// CHỈ random tối đa đến Bậc 3 (48 kỹ năng: T1=12, T2=9, T3=27).
// KHÔNG cho phép ra sách Bậc 4 và Bậc 5 (độc quyền rơi từ công trình T4-T5).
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

    // Công thức ghép 2 sách kỹ năng bất kỳ -> Tạo ra 1 sách kỹ năng ngẫu nhiên (T1-T3)
    event.shapeless('epicfight:skillbook', [
        'epicfight:skillbook',
        'epicfight:skillbook'
    ]).modifyResult((grid, result) => {
        // Đọc kỹ năng của 2 cuốn sách đầu vào trong bàn chế tạo
        let inputSkills = [];
        try {
            for (let i = 0; i < grid.width * grid.height; i++) {
                let item = grid.get(i);
                if (item && item.id === 'epicfight:skillbook' && item.nbt && item.nbt.skill) {
                    inputSkills.push(String(item.nbt.skill));
                }
            }
        } catch (e) { }

        // Ưu tiên chọn kỹ năng MỚI khác với 2 cuốn đưa vào
        let pool = RECYCLE_VALID_SKILLS.filter(s => !inputSkills.includes(s));
        if (pool.length === 0) pool = RECYCLE_VALID_SKILLS;

        let chosen = pool[Math.floor(Math.random() * pool.length)];
        return Item.of('epicfight:skillbook', `{skill:"${chosen}"}`);
    });
});
