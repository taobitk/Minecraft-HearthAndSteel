ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa công thức gốc (nếu có) để tránh trùng lặp
    event.remove({ output: 'epicfight:bokken' });

    // Bokken (Rank 1 - Mặc định mở đầu game): 2 Gỗ sồi + 1 Que
    event.shaped('epicfight:bokken', [
        '  W',
        ' W ',
        'S  '
    ], {
        W: '#minecraft:planks',
        S: 'minecraft:stick'
    })
        .id('kubejs:craft_epicfight_bokken');
});
