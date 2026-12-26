ServerEvents.recipes(event => {
    // Bước 1: Xóa công thức chế tạo Anvil mặc định của game
    event.remove({ id: 'minecraft:anvil' });

    // Bước 2: Thêm công thức chế tạo mới cho Anvil (Đồng & Sắt)
    event.shaped(
        'minecraft:anvil',
        [
            'CCC', // Hàng 1: 3 phôi đồng
            ' I ', // Hàng 2: 1 phôi sắt ở giữa
            'III'  // Hàng 3: 3 phôi sắt
        ],
        {
            C: 'minecraft:copper_ingot',
            I: 'minecraft:iron_ingot'
        }
    );
});
