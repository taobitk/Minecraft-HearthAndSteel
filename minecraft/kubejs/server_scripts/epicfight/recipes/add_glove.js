ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa công thức gốc (nếu có) để tránh trùng lặp
    event.remove({ output: 'epicfight:glove' });

    // Glove (Rank 2 - Mặc định mở đầu game): 4 Da thuộc + 1 Dây chỉ
    event.shaped('epicfight:glove', [
        ' L ',
        'LSL',
        ' L '
    ], {
        L: 'minecraft:leather',
        S: 'minecraft:string'
    })
        .id('kubejs:craft_epicfight_glove');
});
