// Tên file: kubejs/server_scripts/kubejs/mechanics/mech_difficulty_scaling.js
// Mục đích: Tự động tăng HP, Sát thương và Giáp cho Quái vật Hostile theo số ngày sử dụng AttributeModifier UUID riêng biệt (Lớp 2).
// Loại trừ hoàn toàn Lính (HumanCompanions) và Thú cưng (Petting).
// Sửa lỗi tự động hồi đầy máu mỗi 5 giây bằng cách chỉ cập nhật Modifier khi chỉ số thay đổi.

(function () {
    const UUID = Java.loadClass('java.util.UUID');
    const AttributeModifier = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier');
    const Operation = Java.loadClass('net.minecraft.world.entity.ai.attributes.AttributeModifier$Operation');

    // UUID cố định dành riêng cho Buff Theo Ngày của Quái
    const DAY_HP_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000001');
    const DAY_ATK_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000002');
    const DAY_ARMOR_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000003');

    // UUID dành riêng cho Epic Fight Combat Attributes
    const DAY_ARMOR_NEG_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000004');
    const DAY_IMPACT_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000005');
    const DAY_STUN_ARMOR_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000006');
    const DAY_WEIGHT_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000007');
    const DAY_SPEED_UUID = UUID.fromString('a1b2c3d4-1111-1111-1111-000000000008');

    const targetMobs = [
        // --- Zombies (17 quái) ---
        'minecraft:zombie', // Zombie
        'minecraft:husk', // Husk (Zombie sa mạc)
        'minecraft:drowned', // Drowned (Zombie chết đuối)
        'minecraft:zombie_villager', // Zombie Villager
        'minecraft:zombified_piglin', // Zombified Piglin
        'variantsandventures:thicket', // Thicket (Zombie Rừng Rậm)
        'variantsandventures:gelid', // Gelid (Zombie Băng Giá)
        'unique_mobs:sprinter_zombie', // Sprinter Zombie (Zombie Chạy Nhanh)
        'unique_mobs:armored_zombie', // Armored Zombie (Zombie Thiết Giáp)
        'unique_mobs:venomous_zombie', // Venomous Zombie (Zombie Độc Tố)
        'unique_mobs:plague_zombie', // Plague Zombie (Zombie Dịch Bệnh)
        'unique_mobs:builder_zombie', // Builder Zombie (Zombie Thợ Xây)
        'unique_mobs:frozen_zombie', // Frozen Zombie (Zombie Băng)
        'unique_mobs:infernal_zombie', // Infernal Zombie (Zombie Hỏa Ngục)
        'unique_mobs:wither_zombie', // Wither Zombie (Zombie Khô Héo)
        'unique_mobs:ender_zombie', // Ender Zombie (Zombie Dịch Chuyển)
        'unique_mobs:blossom_zombie', // Blossom Zombie (Zombie Anh Đào)
        // --- Skeletons (11 quái) ---
        'minecraft:skeleton', // Skeleton (Bộ Xương Cung Thủ)
        'minecraft:stray', // Stray (Xương Băng Tuyết)
        'minecraft:wither_skeleton', // Wither Skeleton (Xương Đen Địa Ngục)
        'variantsandventures:verdant', // Verdant (Xương Lá Xanh)
        'variantsandventures:murk', // Murk (Xương Đầm Lầy Bùn)
        'unique_mobs:multishot_skeleton', // Multishot Skeleton (Xương Bắn Chùm)
        'unique_mobs:sniper_skeleton', // Sniper Skeleton (Xương Bắn Tỉa Tầm Xa)
        'unique_mobs:poison_skeleton', // Poison Skeleton (Xương Tẩm Độc)
        'unique_mobs:ember_skeleton', // Ember Skeleton (Xương Tàn Lửa)
        'unique_mobs:ender_skeleton', // Ender Skeleton (Xương Hư Không)
        'unique_mobs:blossom_skeleton', // Blossom Skeleton (Xương Hoa Anh Đào)
        // --- Creepers (10 quái) ---
        'minecraft:creeper', // Creeper (Quái Nổ)
        'unique_mobs:burrowing_creeper', // Burrowing Creeper (Creeper Độn Thổ)
        'unique_mobs:ender_creeper', // Ender Creeper (Creeper Dịch Chuyển)
        'unique_mobs:lightning_creeper', // Lightning Creeper (Creeper Lôi Điện)
        'unique_mobs:sculk_creeper', // Sculk Creeper (Creeper Hắc Ám Sculk)
        'unique_mobs:frost_creeper', // Frost Creeper (Creeper Băng Giá)
        'unique_mobs:magma_creeper', // Magma Creeper (Creeper Nham Thạch)
        'unique_mobs:toxic_creeper', // Toxic Creeper (Creeper Độc Khí)
        'unique_mobs:wither_creeper', // Wither Creeper (Creeper Khô Héo)
        'unique_mobs:blossom_creeper', // Blossom Creeper (Creeper Hoa)
        // --- Spiders_and_Arthropods (8 quái) ---
        'minecraft:spider', // Spider (Nhện Thường)
        'minecraft:cave_spider', // Cave Spider (Nhện Hang Độc)
        'unique_mobs:jumping_spider', // Jumping Spider (Nhện Nhảy Cóc Tầm Xa)
        'unique_mobs:spitting_spider', // Spitting Spider (Nhện Nhổ Tơ Độc)
        'unique_mobs:web_spinner_spider', // Web Spinner Spider (Nhện Giăng Bẫy Tơ)
        'unique_mobs:ice_spider', // Ice Spider (Nhện Băng)
        'unique_mobs:magma_spider', // Magma Spider (Nhện Nham Thạch)
        'unique_mobs:wither_spider', // Wither Spider (Nhện Khô Héo)
        // --- Endermen (4 quái) ---
        'minecraft:enderman', // Enderman
        'unique_mobs:assassin_enderman', // Assassin Enderman (Enderman Sát Thủ)
        'unique_mobs:enraged_enderman', // Enraged Enderman (Enderman Cuồng Nộ)
        'unique_mobs:blossom_enderman', // Blossom Enderman (Enderman Hoa Anh Đào)
        // --- Illagers_and_Raids (17 quái) ---
        'minecraft:pillager', // Pillager (Kẻ Cướp Nỏ)
        'minecraft:vindicator', // Vindicator (Kẻ Phục Kích Rìu Sắt)
        'minecraft:evoker', // Evoker (Phù Thủy Triệu Hồi)
        'minecraft:ravager', // Ravager (Quái Thú Tàn Phá)
        'minecraft:witch', // Witch (Mụ Phù Thủy)
        'takesapillage:archer', // Archer (Pillager Cung Thủ)
        'takesapillage:skirmisher', // Skirmisher (Kẻ Đột Kích Dao Găm)
        'takesapillage:legioner', // Legioner (Lính Quân Đoàn Thiết Giáp Khiên)
        'illagerinvasion:basher', // Basher (Đấu Sĩ Khiên Chùy)
        'illagerinvasion:marauder', // Marauder (Kẻ Cướp Rìu Chiến)
        'illagerinvasion:necromancer', // Necromancer (Phù Thủy Hồi Sinh Tử Khí)
        'illagerinvasion:alchemist', // Alchemist (Nhà Giả Kim)
        'illagerinvasion:firecaller', // Firecaller (Pháp Sư Hỏa Ngục)
        'illagerinvasion:sorcerer', // Sorcerer (Phù Thủy Huyễn Thuật)
        'illagerinvasion:provoker', // Provoker (Kẻ Khiêu Khích Kích Động)
        'illagerinvasion:archivist', // Archivist (Học Giả Cổ Tự)
        'illagerinvasion:surrendered', // Surrendered (Linh Hồn Sa Ngã)
        // --- Nether_and_Blazes (11 quái) ---
        'minecraft:blaze', // Blaze (Quỷ Lửa)
        'unique_mobs:blast_blaze', // Blast Blaze (Blaze Nổ Công Phá)
        'unique_mobs:brand_blaze', // Brand Blaze (Blaze Khắc Hỏa)
        'unique_mobs:soul_blaze', // Soul Blaze (Blaze Lửa Linh Hồn Lam)
        'unique_mobs:storm_blaze', // Storm Blaze (Blaze Bão Tố)
        'unique_mobs:wither_blaze', // Wither Blaze (Blaze Khô Héo)
        'minecraft:piglin', // Piglin
        'minecraft:piglin_brute', // Piglin Brute (Đại Chiến Binh Heo)
        'minecraft:hoglin', // Hoglin (Heo Rừng Địa Ngục)
        'minecraft:zoglin', // Zoglin (Heo Rừng Zombie)
        'minecraft:magma_cube', // Magma Cube (Khối Dung Nham)
        // --- Ghasts_and_Flying (5 quái) ---
        'minecraft:ghast', // Ghast (Ma Địa Ngục)
        'unique_mobs:delta_ghast', // Delta Ghast (Ghast Tro Núi Lửa)
        'unique_mobs:wither_ghast', // Wither Ghast (Ghast Khô Héo)
        'minecraft:phantom', // Phantom (Quái Vật Ác Mộng)
        'minecraft:vex', // Vex (Tiểu Quỷ)
        // --- Special_and_Pests (7 quái) ---
        'minecraft:slime', // Slime (Khối Chất Nhầy)
        'minecraft:silverfish', // Silverfish (Bọ Nhuyễn Thể)
        'minecraft:endermite', // Endermite (Bọ Hư Không)
        'unique_mobs:blightling', // Blightling (Ấu Trùng Tàn Tích)
        'unique_mobs:obsidling', // Obsidling (Ấu Trùng Hắc Diện Thạch)
        'unique_mobs:rageling', // Rageling (Ấu Trùng Cuồng Bạo)
        'unique_mobs:skitterling', // Skitterling (Bọ Lắt Léo)
    ];

    function calculateDaySpeedPenalty(day) {
        // Offsets mech_monster_speed_boost.js (1.35x) smoothly across days 1-5:
        // Day 1 (0): -25% (~1.01x vanilla), Day 2 (1): -19%, Day 3 (2): -13%, Day 4 (3): -6%, Day 5+ (4+): 0% (1.35x)
        if (day <= 0) return -0.25;
        if (day === 1) return -0.19;
        if (day === 2) return -0.13;
        if (day === 3) return -0.06;
        return 0.0;
    }

    function calculateDayBonuses(day) {
        if (day <= 0) return { hp: 0, atk: 0, armor: 0, armorNeg: 0, impact: 0, stunArmor: 0, weight: 0, speedMult: -0.25 };

        let hpBonus = 0;
        if (day <= 5) {
            hpBonus = day * 5.0; // Ngày 1-5: +5.0 HP/ngày
        } else if (day <= 10) {
            hpBonus = 25.0 + (day - 5) * 3.0; // Ngày 6-10: +3.0 HP/ngày
        } else if (day <= 15) {
            hpBonus = 40.0 + (day - 10) * 4.0; // Ngày 11-15: +4.0 HP/ngày
        } else {
            hpBonus = 60.0 + (day - 15) * 7.0; // Ngày 16 trở đi: +7.0 HP/ngày
        }

        let attackBonus = Math.min(day * 0.5, 5.0);
        let armorBonus = Math.min(Math.floor(day / 5) * 2.0, 10.0);

        // --- EPIC FIGHT ATTRIBUTES (Phương án A - Cân bằng Soulslike) ---
        // 1. Armor Negation (%): Ngày 1-5: +1%/ngày, Ngày 6-10: +1.5%/ngày, Ngày 11+: +2%/ngày, Max 30%
        let armorNegBonus = 0;
        if (day <= 5) {
            armorNegBonus = day * 1.0;
        } else if (day <= 10) {
            armorNegBonus = 5.0 + (day - 5) * 1.5;
        } else {
            armorNegBonus = 12.5 + (day - 10) * 2.0;
        }
        armorNegBonus = Math.min(armorNegBonus, 30.0);

        // 2. Impact: Ngày 1-5: +0.25/ngày, Ngày 6-10: +0.35/ngày, Max 3.0
        let impactBonus = 0;
        if (day <= 5) {
            impactBonus = day * 0.25;
        } else if (day <= 10) {
            impactBonus = 1.25 + (day - 5) * 0.35;
        } else {
            impactBonus = 3.0;
        }
        impactBonus = Math.min(impactBonus, 3.0);

        // 3. Stun Armor: Ngày 1-5: +0.6/ngày, Ngày 6-10: +0.6/ngày, Max 6.0 (Sau ngày 10 dừng)
        let stunArmorBonus = Math.min(day * 0.6, 6.0);

        // 4. Weight: Ngày 1-5: +2/ngày, Ngày 6-10: +4/ngày, Ngày 11+: +5/ngày, Max 100
        let weightBonus = 0;
        if (day <= 5) {
            weightBonus = day * 2.0;
        } else if (day <= 10) {
            weightBonus = 10.0 + (day - 5) * 4.0;
        } else {
            weightBonus = 30.0 + (day - 10) * 5.0;
        }
        weightBonus = Math.min(weightBonus, 100.0);

        return {
            hp: hpBonus,
            atk: attackBonus,
            armor: armorBonus,
            armorNeg: armorNegBonus,
            impact: impactBonus,
            stunArmor: stunArmorBonus,
            weight: weightBonus,
            speedMult: calculateDaySpeedPenalty(day)
        };
    }

    function applyDayScalingModifier(entity, day) {
        if (!entity || !entity.alive) return;

        let eType = (global.MobEquipCore && global.MobEquipCore.getEntityId)
            ? global.MobEquipCore.getEntityId(entity)
            : String(entity.type).replace(/^entity\.([^.]+)\./, '$1:');

        // LOẠI TRỪ HOÀN TOÀN: Chỉ áp dụng cho quái Vanilla Hostile, tuyệt đối KHÔNG tăng cho HumanCompanions hay Petting!
        if (!targetMobs.includes(eType)) return;

        let bonuses = calculateDayBonuses(day);

        // 1. Cập nhật Máu tối đa (Max HP) bằng AttributeModifier (Chỉ cập nhật khi giá trị thay đổi)
        // Dùng cờ persistentData 'hs_day_scaled_init' để không bao giờ hồi đầy máu quái khi chunk reload (transient modifier không lưu NBT)
        let hpAttr = entity.getAttribute('minecraft:generic.max_health');
        if (hpAttr) {
            let existingMod = hpAttr.getModifier(DAY_HP_UUID);
            if (!existingMod || existingMod.amount !== bonuses.hp) {
                hpAttr.removeModifier(DAY_HP_UUID);
                if (bonuses.hp > 0) {
                    hpAttr.addTransientModifier(new AttributeModifier(DAY_HP_UUID, 'Day Scaling HP Bonus', bonuses.hp, Operation.ADDITION));
                    let pData = entity.persistentData;
                    let alreadyScaled = pData && pData.getBoolean('hs_day_scaled_init');
                    if (!existingMod && !alreadyScaled) {
                        entity.health = hpAttr.getValue();
                    }
                    if (pData) {
                        pData.putBoolean('hs_day_scaled_init', true);
                    }
                }
                if (entity.health > hpAttr.getValue()) {
                    entity.health = hpAttr.getValue();
                }
            }
        }

        // Helper cập nhật AttributeModifier an toàn (tự động bỏ qua nếu mob không có attribute đó)
        function updateAttrMod(attrName, uuid, modName, value) {
            let attr = entity.getAttribute(attrName);
            if (!attr) return;
            let existingMod = attr.getModifier(uuid);
            if (!existingMod || existingMod.amount !== value) {
                attr.removeModifier(uuid);
                if (value > 0) {
                    attr.addTransientModifier(new AttributeModifier(uuid, modName, value, Operation.ADDITION));
                }
            }
        }

        // 2. Cập nhật Sát thương (Attack Damage) & Giáp (Armor)
        updateAttrMod('minecraft:generic.attack_damage', DAY_ATK_UUID, 'Day Scaling ATK Bonus', bonuses.atk);
        updateAttrMod('minecraft:generic.armor', DAY_ARMOR_UUID, 'Day Scaling Armor Bonus', bonuses.armor);

        // 3. Cập nhật 4 chỉ số Epic Fight Combat
        updateAttrMod('epicfight:armor_negation', DAY_ARMOR_NEG_UUID, 'Day Scaling Armor Negation', bonuses.armorNeg);
        updateAttrMod('epicfight:impact', DAY_IMPACT_UUID, 'Day Scaling Impact', bonuses.impact);
        updateAttrMod('epicfight:stun_armor', DAY_STUN_ARMOR_UUID, 'Day Scaling Stun Armor', bonuses.stunArmor);
        updateAttrMod('epicfight:weight', DAY_WEIGHT_UUID, 'Day Scaling Weight', bonuses.weight);

        // 4. Hãm tốc độ quái ngày 1-5 (MULTIPLY_BASE) -> về 100% (1.35x) đúng ngày 5 (day >= 4)
        let speedAttr = entity.getAttribute('minecraft:generic.movement_speed');
        if (speedAttr) {
            let existingSpd = speedAttr.getModifier(DAY_SPEED_UUID);
            if (!existingSpd || Math.abs(existingSpd.amount - bonuses.speedMult) > 0.0001) {
                speedAttr.removeModifier(DAY_SPEED_UUID);
                if (bonuses.speedMult !== 0) {
                    speedAttr.addTransientModifier(new AttributeModifier(DAY_SPEED_UUID, 'Day 1-5 Speed Ramp', bonuses.speedMult, Operation.MULTIPLY_BASE));
                }
            }
        }
    }

    // 1. Áp dụng ngay khi thực thể mới được spawn ra
    EntityEvents.spawned(event => {
        try {
            let level = event.level;
            if (level) {
                let dt = (typeof level.dayTime === 'function') ? level.dayTime() : level.dayTime;
                let day = Math.floor(Number(dt) / 24000);
                applyDayScalingModifier(event.entity, day);
            }
        } catch (err) { }
    });

    // 2. Định kỳ quét cập nhật chỉ số mỗi 10 giây cho thực thể xung quanh người chơi
    PlayerEvents.tick(event => {
        let player = event.player;
        if (player.age % 200 === 0) {
            let level = player.level;
            if (level) {
                let dt = (typeof level.dayTime === 'function') ? level.dayTime() : level.dayTime;
                let day = Math.floor(Number(dt) / 24000);
                try {
                    let aabb = player.boundingBox.inflate(32);
                    let entities = level.getEntitiesWithin(aabb);
                    entities.forEach(entity => {
                        applyDayScalingModifier(entity, day);
                    });
                } catch (err) { }
            }
        }
    });
})();
