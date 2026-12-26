ServerEvents.recipes(event => {
    // Xóa công thức ống nhòm mặc định
    event.remove({ id: 'minecraft:spyglass' });

    // Thêm công thức mới cho Ống Nhòm (Kính & Phôi Đồng)
    event.shaped(
        'minecraft:spyglass',
        [
            'G', // Hàng 1: Kính
            'C', // Hàng 2: Phôi đồng
            'C'  // Hàng 3: Phôi đồng
        ],
        {
            G: 'minecraft:glass',
            C: 'minecraft:copper_ingot'
        }
    );
});
