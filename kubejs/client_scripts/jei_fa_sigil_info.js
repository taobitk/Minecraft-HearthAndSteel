// client_scripts/jei_fa_sigil_info.js
// Adds clear usage instructions in JEI for the 5 Fantasy Armor Upgrade Sigils.

JEIEvents.information(event => {
    const info = [
        ['kubejs:fa_sigil_1', '+0 (Sắt)', '+1 (Vàng)'],
        ['kubejs:fa_sigil_2', '+1 (Vàng)', '+2 (Lục bảo)'],
        ['kubejs:fa_sigil_3', '+2 (Lục bảo)', '+3 (Kim cương)'],
        ['kubejs:fa_sigil_4', '+3 (Kim cương)', '+4 (Netherite)'],
        ['kubejs:fa_sigil_5', '+4 (Netherite)', '+5 (Endgame)']
    ];

    info.forEach(([id, fromTier, toTier]) => {
        event.addItem(id, [
            'Cách dùng Ấn Cường Hóa Giáp Fantasy Armor:',
            '1. Đổi giáp sắt (Iron) trong Máy Cắt Đá (Stonecutter) để lấy bất kỳ bộ Fantasy Armor +0 nào.',
            '2. MẶC giáp ' + fromTier + ' lên người (hoặc cầm tay phụ).',
            '3. Cầm Ấn này ở TAY CHÍNH rồi CHUỘT PHẢI — tự động nâng mảnh đúng bậc lên ' + toTier + '!',
            '• Giữ nguyên 100% Enchant và RepairCost.',
            '• Mặc đủ 4/4 món cùng bộ ở +5 để mở hiệu ứng Set Bonus đặc biệt!'
        ]);
    });
});
