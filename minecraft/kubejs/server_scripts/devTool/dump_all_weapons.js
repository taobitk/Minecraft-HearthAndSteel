// // Server Script: Tự động xuất danh sách TOÀN BỘ Vũ Khí / Vật phẩm CÓ SÁT THƯƠNG (Attack Damage)
// // Kích hoạt khi vào thế giới hoặc khi gõ lệnh /reload

// ServerEvents.recipes(event => {
//     try {
//         let ForgeRegistries = Java.loadClass('net.minecraftforge.registries.ForgeRegistries');
//         let EquipmentSlot = Java.loadClass('net.minecraft.world.entity.EquipmentSlot');
//         let Attributes = Java.loadClass('net.minecraft.world.entity.ai.attributes.Attributes');
//         let weaponsByMod = {};
//         let allWeapons = [];

//         ForgeRegistries.ITEMS.forEach(item => {
//             try {
//                 let stack = item.getDefaultInstance();
//                 let modifiers = item.getAttributeModifiers(EquipmentSlot.MAINHAND, stack);
//                 let dmgMods = modifiers.get(Attributes.ATTACK_DAMAGE);

//                 if (dmgMods && !dmgMods.isEmpty()) {
//                     let bonusDmg = 0;
//                     dmgMods.forEach(m => {
//                         bonusDmg += m.getAmount();
//                     });

//                     // Bất kỳ món nào cộng thêm sát thương (Attack Damage > 0)
//                     if (bonusDmg > 0) {
//                         let id = ForgeRegistries.ITEMS.getKey(item).toString();
//                         let modid = id.split(':')[0];
//                         let name = stack.getHoverName().getString();

//                         // Lấy tốc độ đánh nếu có
//                         let spdMods = modifiers.get(Attributes.ATTACK_SPEED);
//                         let bonusSpd = 0;
//                         if (spdMods && !spdMods.isEmpty()) {
//                             spdMods.forEach(m => { bonusSpd += m.getAmount(); });
//                         }
//                         let totalSpd = 4.0 + bonusSpd; // Tốc độ cơ bản player là 4.0

//                         let weaponData = {
//                             id: id,
//                             name: name,
//                             mod: modid,
//                             bonus_damage: Math.round(bonusDmg * 100) / 100,
//                             total_damage: Math.round((1 + bonusDmg) * 100) / 100,
//                             attack_speed: Math.round(totalSpd * 100) / 100
//                         };

//                         if (!weaponsByMod[modid]) weaponsByMod[modid] = [];
//                         weaponsByMod[modid].push(weaponData);
//                         allWeapons.push(weaponData);
//                     }
//                 }
//             } catch (itemErr) {
//                 // Bỏ qua item nếu gặp lỗi nội bộ
//             }
//         });

//         // Sắp xếp tổng danh sách theo sát thương giảm dần
//         allWeapons.sort((a, b) => b.total_damage - a.total_damage);

//         // Xuất file JSON
//         let outputData = {
//             total_weapons_found: allWeapons.length,
//             total_mods: Object.keys(weaponsByMod).length,
//             weapons_by_mod: weaponsByMod,
//             all_weapons_sorted_by_damage: allWeapons
//         };
//         JsonIO.write('nhap/all_weapons_with_damage.json', outputData);

//         console.log(`[KubeJS] ⚔️ ĐÃ XUẤT THÀNH CÔNG ${allWeapons.length} VŨ KHÍ VÀO nhap/all_weapons_with_damage.json!`);
//     } catch (err) {
//         console.log('[KubeJS] Lỗi xuất danh sách vũ khí: ' + err);
//     }
// });
