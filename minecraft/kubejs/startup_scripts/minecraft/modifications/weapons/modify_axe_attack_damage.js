// startup_scripts/minecraft/modifications/weapons/modify_axe_attack_damage.js
// -----------------------------------------------------------------
// Nerf Attack Damage của 3 rìu đầu game (Gỗ, Đá, Sắt) về mức Kiếm + 1
// (Vì trong Epic Fight, rìu có chỉ số Impact / gây choáng rất cao)
//
// Đối chiếu Kiếm hiện tại (player base=1 + sword):
//   Wooden:    Sword=4  -> target Axe=5  (Vanilla=7, delta -2)
//   Stone:     Sword=5  -> target Axe=6  (Vanilla=9, delta -3)
//   Iron:      Sword=7  -> target Axe=8  (Vanilla=9, delta -1)
//   Gold:      Sword=7  -> Vanilla Axe=7  (đã <= Sword+1, giữ nguyên)
//   Diamond:   Sword=10 -> Vanilla Axe=9  (đã <= Sword+1, giữ nguyên)
//   Netherite: Sword=12 -> Vanilla Axe=10 (đã <= Sword+1, giữ nguyên)
// -----------------------------------------------------------------

ItemEvents.modification(event => {
    // Wooden Axe: 7 -> 5 (-2)
    event.modify('minecraft:wooden_axe', item => {
        item.addAttribute('minecraft:generic.attack_damage',
            'b1c2d3e4-f5a6-7890-bcde-fa1234567901',
            'KubeJS Axe Nerf', -2.0, 'ADDITION');
    });

    // Stone Axe: 9 -> 6 (-3)
    event.modify('minecraft:stone_axe', item => {
        item.addAttribute('minecraft:generic.attack_damage',
            'b1c2d3e4-f5a6-7890-bcde-fa1234567902',
            'KubeJS Axe Nerf', -3.0, 'ADDITION');
    });

    // Iron Axe: 9 -> 8 (-1)
    event.modify('minecraft:iron_axe', item => {
        item.addAttribute('minecraft:generic.attack_damage',
            'b1c2d3e4-f5a6-7890-bcde-fa1234567903',
            'KubeJS Axe Nerf', -1.0, 'ADDITION');
    });
});
