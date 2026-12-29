// FileName: kubejs/server_scripts/minecraft/recipes/materials/add_iron_from_copper.js
// Mục đích: Thêm công thức chế tạo thỏi sắt từ 5 thỏi đồng và 1 than đá hoặc than củi (#minecraft:coals).

ServerEvents.recipes(event => {
  event.shaped(
    Item.of('minecraft:iron_ingot', 1), // Kết quả: 1 thỏi sắt
    [
      'CCC',
      'CBC'
    ],
    {
      C: 'minecraft:copper_ingot', // 5 thỏi đồng
      B: '#minecraft:coals'        // Than đá hoặc than củi
    }
  ).id('kubejs:craft/iron_ingot_from_copper');
});
