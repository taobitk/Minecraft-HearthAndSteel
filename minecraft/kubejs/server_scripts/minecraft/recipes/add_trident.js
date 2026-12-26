ServerEvents.recipes(event => {
    // Xóa công thức gốc (nếu có từ mod khác)
    event.remove({ output: 'minecraft:trident' });

    // Đinh Ba (Rank 4): 2 Kim Cương + 3 Sắt + 1 Que
    event.shaped('minecraft:trident', [
        'DID',
        ' I ',
        ' S '
    ], {
        D: 'minecraft:diamond',
        I: 'minecraft:iron_ingot',
        S: 'minecraft:stick'
    })
    .id('kubejs:craft_minecraft_trident')
    .stage('stage_craft_minecraft_trident');
});
