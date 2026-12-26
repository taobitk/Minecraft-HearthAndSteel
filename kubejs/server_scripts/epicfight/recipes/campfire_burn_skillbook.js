ServerEvents.recipes(event => {
    // Nếu chưa cài mod Epic Fight thì bỏ qua để tránh lỗi nguyên liệu trống
    if (!Platform.isLoaded('epicfight')) return;

    // Thêm công thức đốt sách kỹ năng Epic Fight trên lửa trại (Campfire)
    // Đốt một quyển 'epicfight:skillbook' bất kỳ sẽ cho ra 1 thỏi vàng
    event.campfireCooking(
        'minecraft:gold_ingot',      // Thành phẩm
        'epicfight:skillbook'        // Nguyên liệu
    ).xp(1.0).cookingTime(600);      // 1.0 kinh nghiệm, thời gian đốt là 30 giây
});
