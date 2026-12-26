// client_scripts/harvest_armor_tooltip.js
ItemEvents.tooltip(event => {
    ['helmet', 'chestplate', 'leggings', 'boots'].forEach(slot => {
        event.add(`kubejs:harvest_${slot}`, [
            '§a[Bộ Thần Nông] §720 ARM / 20 Tough / W 10 / SA 20',
            '§eĐủ 4 món: §fKháng Độc + Speed I + +1 nông sản khi gặt cây chín'
        ]);
    });
});
