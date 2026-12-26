ServerEvents.recipes(event => {
    // Thêm công thức chế tạo có hình dạng cho Yên Ngựa (Saddle)
    event.shaped(
        'minecraft:saddle',
        [
            'LLL', // Hàng 1: 3 miếng da thuộc
            'I I'  // Hàng 2: 2 phôi sắt ở hai bên
        ],
        {
            L: 'minecraft:leather',
            I: 'minecraft:iron_ingot'
        }
    );
});
