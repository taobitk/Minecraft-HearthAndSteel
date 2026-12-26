ServerEvents.recipes(event => {
    if (!Platform.isLoaded('epicfight')) return;

    // Xóa công thức gốc để thay thế hoàn toàn bằng công thức chuẩn có gắn Stage
    event.remove({ output: 'epicfight:uchigatana' });

    event.shaped('epicfight:uchigatana', [
        'GDG',
        'GDG',
        'GLG'
    ], {
        G: 'minecraft:gold_ingot',
        D: 'minecraft:diamond',
        L: 'minecraft:lava_bucket'
    })
        .id('kubejs:craft_epicfight_uchigatana')
        .stage('stage_craft_epicfight_uchigatana');
});
