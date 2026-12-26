#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KubeJS Architecture Organizer & Linter (newGame instance)
Quy hoạch và chuẩn hóa cấu trúc thư mục kubejs/startup_scripts và kubejs/server_scripts
theo chuẩn phân cấp: <root> / <mod_name | modA_modB> / <category> / <single_responsibility_file.js>
"""

import os
import sys
import shutil
import argparse

# Thiết lập encoding UTF-8 cho Windows console
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))

# Xác định KUBEJS_DIR linh hoạt (bất kể file nằm trong devTool hay root)
if os.path.basename(CURRENT_DIR) == 'devTool':
    KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..', '..'))
    BASE_DIR = os.path.abspath(os.path.join(KUBEJS_DIR, '..'))
elif os.path.basename(CURRENT_DIR) == 'scripts':
    KUBEJS_DIR = os.path.abspath(os.path.join(CURRENT_DIR, '..'))
    BASE_DIR = os.path.abspath(os.path.join(KUBEJS_DIR, '..'))
elif os.path.basename(CURRENT_DIR) == 'kubejs':
    KUBEJS_DIR = CURRENT_DIR
    BASE_DIR = os.path.abspath(os.path.join(KUBEJS_DIR, '..'))
else:
    BASE_DIR = CURRENT_DIR
    KUBEJS_DIR = os.path.join(BASE_DIR, 'kubejs')

STARTUP_DIR = os.path.join(KUBEJS_DIR, 'startup_scripts')
SERVER_DIR = os.path.join(KUBEJS_DIR, 'server_scripts')

def build_startup_mapping():
    """Bản đồ ánh xạ cho toàn bộ file trong startup_scripts."""
    m = {}
    
    m['item_registry.js'] = 'kubejs/items/reg_master_index.js'
    
    # 2. Entity modifications
    m['entity_modifications/modify_boss_attributes.js'] = 'minecraft/modifications/entity_attributes/modify_boss_attributes.js'
    m['entity_modifications/modify_companions_attributes.js'] = 'humancompanions/modifications/modify_companions_attributes.js'
    m['entity_modifications/modify_hostile_attributes.js'] = 'minecraft/modifications/entity_attributes/modify_hostile_attributes.js'
    m['entity_modifications/modify_neutral_attributes.js'] = 'minecraft/modifications/entity_attributes/modify_neutral_attributes.js'
    m['entity_modifications/modify_unused_attributes.js'] = 'minecraft/modifications/entity_attributes/modify_unused_attributes.js'
    m['entity_modifications/modify_utility_attributes.js'] = 'minecraft/modifications/entity_attributes/modify_utility_attributes.js'
    m['entity_modifications/modify_wom_attributes.js'] = 'wom/modifications/modify_wom_attributes.js'
    m['entity_modifications/tạm dừng/modify_human_companions.js'] = 'disabled/startup/modify_human_companions.js'
    m['entity_modifications/tạm dừng/modify_legendary_monsters.js'] = 'disabled/startup/modify_legendary_monsters.js'
    
    # 3. Item modifications
    m['item_modifications/modify_cdmoveset_and_wom_durability.js'] = 'cdmoveset/modifications/modify_cdmoveset_durability.js'
    m['item_modifications/modify_wom_durability.js'] = 'wom/modifications/modify_wom_durability.js'
    m['item_modifications/modify_wand_durability.js'] = 'constructionwand/modifications/modify_wand_durability.js'
    m['item_modifications/modify_uchigatana_durability.js'] = 'epicfight/modifications/modify_uchigatana_durability.js'
    m['item_modifications/cdmoveset/modify_great_tachi_speed.js'] = 'cdmoveset/modifications/modify_great_tachi_speed.js'
    m['item_modifications/legendary_monsters/creative_tab_note.js'] = 'legendary_monsters/modifications/creative_tab_note.js'
    m['item_modifications/legendary_monsters/remove_creative.js'] = 'legendary_monsters/modifications/remove_creative.js'
    m['item_modifications/minecraft/modify_chainmail_armor.js'] = 'minecraft/modifications/armor/modify_chainmail_armor.js'
    m['item_modifications/minecraft/modify_diamond_armor.js'] = 'minecraft/modifications/armor/modify_diamond_armor.js'
    m['item_modifications/minecraft/modify_gold_armor.js'] = 'minecraft/modifications/armor/modify_gold_armor.js'
    m['item_modifications/minecraft/modify_iron_armor.js'] = 'minecraft/modifications/armor/modify_iron_armor.js'
    m['item_modifications/minecraft/modify_leather_armor.js'] = 'minecraft/modifications/armor/modify_leather_armor.js'
    m['item_modifications/minecraft/modify_netherite_armor.js'] = 'minecraft/modifications/armor/modify_netherite_armor.js'
    m['item_modifications/minecraft/modify_iron_tools.js'] = 'minecraft/modifications/weapons/modify_iron_tools.js'
    m['item_modifications/minecraft/modify_sword_attack_damage.js'] = 'minecraft/modifications/weapons/modify_sword_attack_damage.js'
    m['item_modifications/minecraft/modify_tools_durability.js'] = 'minecraft/modifications/weapons/modify_tools_durability.js'
    m['item_modifications/minecraft/modify_potion_stack.js'] = 'minecraft/modifications/items/modify_potion_stack.js'
    m['item_modifications/minecraft/nerf_cooked_food.js'] = 'minecraft/modifications/items/nerf_cooked_food.js'
    m['item_modifications/prefab/modify_prefab_sword_speed.js'] = 'prefab/modifications/modify_prefab_sword_speed.js'
    
    # 4. Item registry (Toàn bộ item có namespace kubejs: đều quy về kubejs/items)
    m['item_registry/add_travel_permit.js'] = 'kubejs/items/reg_travel_permit.js'
    m['item_registry/brn_item.js'] = 'kubejs/items/reg_brn_item.js'
    m['item_registry/dragon_bone_ingot.js'] = 'kubejs/items/reg_dragon_bone_ingot.js'
    m['item_registry/nidg_items.js'] = 'kubejs/items/reg_nidg_items.js'
    m['item_registry/register_foods.js'] = 'kubejs/items/reg_foods.js'
    m['item_registry/register_locator_scroll.js'] = 'kubejs/items/reg_locator_scroll.js'
    m['item_registry/register_magic_orb.js'] = 'kubejs/items/reg_magic_orb.js'
    m['item_registry/register_nature_gem.js'] = 'kubejs/items/reg_nature_gem.js'
    m['item_registry/register_pyro_seal.js'] = 'kubejs/items/reg_pyro_seal.js'
    m['item_registry/register_ring_coin.js'] = 'kubejs/items/reg_ring_coin.js'
    m['item_registry/register_soldier_armor.js'] = 'kubejs/items/reg_soldier_armor.js'
    m['item_registry/register_soldier_swords.js'] = 'kubejs/items/reg_soldier_swords.js'
    
    # 5. Mechanics & settings
    m['mechanics/anvil_leather_armor_upgrade.js'] = 'minecraft/mechanics/anvil_leather_armor_upgrade.js'
    m['mechanics/anvil_soldier_armor.js'] = 'minecraft/mechanics/anvil_soldier_armor.js'
    m['mechanics/force_receptionist.js'] = 'bountiful/mechanics/force_receptionist.js'
    m['settings/setting_hide_creative_items.js'] = 'general/settings/setting_hide_creative_items.js'
    m['world_gen/worldgen_remove_ores.js'] = 'general/world_gen/worldgen_remove_ores.js'
    
    return m

def build_server_mapping():
    """Bản đồ ánh xạ cho toàn bộ file trong server_scripts."""
    m = {}
    
    # 1. Root files & Dev tools
    m['class_weapon_restrictions.js'] = 'originstats/mechanics/class_weapon_restrictions.js'
    m['dump_all_attributes_kubejs.js'] = 'dev_tools/dumpers/dump_all_attributes.js'
    m['dump_all_enchantments_kubejs.js'] = 'dev_tools/dumpers/dump_all_enchantments.js'
    m['dump_all_structures_kubejs.js'] = 'dev_tools/dumpers/dump_all_structures.js'
    m['nbt_to_snbt_sdmshop.py'] = 'dev_tools/scripts/nbt_to_snbt_sdmshop.py'
    m['debug/log_player_origin_and_stats.js'] = 'originstats/mechanics/debug_player_origin_and_stats.js'
    m['removals/epicfight/remove_uchigatana_loot.js'] = 'epicfight/recipes/remove_uchigatana_loot.js'
    
    # 2. Mechanics
    m['mechanics/debug/damage_debug_logger.js'] = 'dev_tools/debuggers/damage_debug_logger.js'
    m['mechanics/epic stats/mech_epic_stats_exp_fix.js'] = 'originstats/mechanics/mech_epic_stats_exp_fix.js'
    m['mechanics/epic stats - humancompanions/mech_humancompanions_epic_stats_buff.js'] = 'originstats_humancompanions/mechanics/mech_humancompanions_epic_stats_buff.js'
    m['mechanics/epic stats - petting/mech_petting_epic_stats_buff.js'] = 'originstats_petting/mechanics/mech_petting_epic_stats_buff.js'
    m['mechanics/epic stats - petting/mech_petting_epic_stats_xp.js'] = 'originstats_petting/mechanics/mech_petting_epic_stats_xp.js'
    m['mechanics/general/auto_grant_class_stages.js'] = 'originstats/mechanics/auto_grant_class_stages.js'
    m['mechanics/general/mech_debug_player.js'] = 'dev_tools/debuggers/mech_debug_player.js'
    m['mechanics/general/mech_difficulty_scaling.js'] = 'minecraft/mechanics/mobs/mech_difficulty_scaling.js'
    m['mechanics/general/mech_gear_unbreakable.js'] = 'general/mechanics/mech_gear_unbreakable.js'
    m['mechanics/general/mech_golem_heart_speed.js'] = 'general/mechanics/mech_golem_heart_speed.js'
    m['mechanics/general/mech_lifesteal.js'] = 'general/mechanics/mech_lifesteal.js'
    m['mechanics/general/mech_prevent_mob_infighting.js'] = 'minecraft/mechanics/mobs/mech_prevent_mob_infighting.js'
    m['mechanics/general/mech_set_player_reach.js'] = 'general/mechanics/mech_set_player_reach.js'
    m['mechanics/general/mech_structure_locator_scroll.js'] = 'general/mechanics/mech_structure_locator_scroll.js'
    m['mechanics/general/prevent_cheeseburger_eat.js'] = 'minecraft/mechanics/prevent_cheeseburger_eat.js'
    m['mechanics/general/prevent_unequipable_armor.js'] = 'originstats/mechanics/prevent_unequipable_armor.js'
    m['mechanics/general/recipe_explorers_compass.js'] = 'explorerscompass/recipes/add_explorers_compass.js'
    m['mechanics/general/structure_locator_preset_list.js'] = 'general/mechanics/structure_locator_preset_list.js'
    m['mechanics/humancompanions/mech_companions_attack_creepers.js'] = 'humancompanions/mechanics/mech_companions_attack_creepers.js'
    m['mechanics/humancompanions/mech_humancompanions_hire.js'] = 'humancompanions/mechanics/mech_humancompanions_hire.js'
    m['mechanics/minecraft/mech_ancient_debris.js'] = 'minecraft/mechanics/mech_ancient_debris.js'
    m['mechanics/minecraft/mech_axe_speed_boost.js'] = 'minecraft/mechanics/mech_axe_speed_boost.js'
    m['mechanics/minecraft/mech_default_gamerules.js'] = 'minecraft/mechanics/mech_default_gamerules.js'
    m['mechanics/minecraft/mech_disable_enchants.js'] = 'minecraft/mechanics/mech_disable_enchants.js'
    m['mechanics/minecraft/mech_dragon_summon_minions.js'] = 'minecraft/mechanics/mech_dragon_summon_minions.js'
    m['mechanics/minecraft/mech_iron_golem_fire_res.js'] = 'minecraft/mechanics/mech_iron_golem_fire_res.js'
    m['mechanics/minecraft/mech_mob_equip_toys.js'] = 'minecraft/mechanics/mobs/mech_mob_equip_toys.js'
    m['mechanics/minecraft/mech_monster_speed_boost.js'] = 'minecraft/mechanics/mobs/mech_monster_speed_boost.js'
    m['mechanics/minecraft/mech_nether_gold.js'] = 'minecraft/mechanics/mech_nether_gold.js'
    m['mechanics/minecraft/mech_trade_restriction.js'] = 'minecraft/mechanics/mech_trade_restriction.js'
    m['mechanics/minecraft/mech_warden_summon_zombies.js'] = 'minecraft/mechanics/mech_warden_summon_zombies.js'
    m['mechanics/minecraft/mech_wither_summon_minions.js'] = 'minecraft/mechanics/mech_wither_summon_minions.js'
    m['mechanics/minecraft/mech_zombie_drop_restriction.js'] = 'minecraft/mechanics/mobs/mech_zombie_drop_restriction.js'
    m['mechanics/petting/mech_petting_owner_sync.js'] = 'petting/mechanics/mech_petting_owner_sync.js'
    m['mechanics/petting/mech_pet_speed_boost.js'] = 'petting/mechanics/mech_pet_speed_boost.js'
    m['mechanics/petting - humancompanions/mech_ally_protection.js'] = 'petting_humancompanions/mechanics/mech_ally_protection.js'
    m['mechanics/petting - humancompanions/mech_petting_team_friendly_fire.js'] = 'petting_humancompanions/mechanics/mech_petting_team_friendly_fire.js'
    m['mechanics/tạm dừng/ban_glitched_items.js'] = 'disabled/server/ban_glitched_items.js'
    m['mechanics/tạm dừng/mech_anti_crash_antitheus.js'] = 'disabled/server/mech_anti_crash_antitheus.js'
    m['mechanics/wom/mech_wom_weapon_speed.js'] = 'wom/mechanics/mech_wom_weapon_speed.js'
    
    # 3. Loot tables
    m['loot_tables/loot_cap_high_tier.js'] = 'general/loot_tables/loot_cap_high_tier.js'
    m['loot_tables/loot_crops_fixed.js'] = 'minecraft/loot_tables/loot_crops_fixed.js'
    m['loot_tables/loot_modify_mobs.js'] = 'minecraft/loot_tables/loot_modify_mobs.js'
    m['loot_tables/loot_reduce_animal_meat.js'] = 'minecraft/loot_tables/loot_reduce_animal_meat.js'
    m['loot_tables/loot_remove_armor_trims.js'] = 'minecraft/loot_tables/loot_remove_armor_trims.js'
    m['loot_tables/tạm dừng/loot_pillager_ominous_bottle.js'] = 'disabled/server/loot_pillager_ominous_bottle.js'
    m['loot_tables/tạm dừng/loot_remove_by_modid.js'] = 'disabled/server/loot_remove_by_modid.js'
    
    # 4. Recipes - root & additions
    m['recipes/bountiful_decree.js'] = 'bountiful/recipes/bountiful_decree.js'
    m['recipes/additions/dragon_bones_armor_recipes.js'] = 'minecraft/recipes/add_dragon_bones_armor.js'
    m['recipes/additions/lock_default_mod_weapons_stages.js'] = 'originstats/recipes/lock_default_mod_weapons_stages.js'
    
    # cdmoveset additions
    m['recipes/additions/cdmoveset/cdmoveset_recipes.js'] = 'cdmoveset/recipes/add_cdmoveset_recipes.js'
    
    # cropsore additions
    m['recipes/additions/cropsore/cropsore_nuggets_recipe.js'] = 'cropsore/recipes/add_cropsore_nuggets.js'
    m['recipes/additions/cropsore/cropsore_seeds_recipe.js'] = 'cropsore/recipes/add_cropsore_seeds.js'
    m['recipes/additions/cropsore/expired_meal_recipe.js'] = 'cropsore/recipes/add_expired_meal.js'
    
    # efn additions
    m['recipes/additions/efn/ancient_sculk_twinblades_recipe.js'] = 'efn/recipes/add_ancient_sculk_twinblades.js'
    m['recipes/additions/efn/blood_weapons_recipe.js'] = 'efn/recipes/add_blood_weapons.js'
    m['recipes/additions/efn/crimson_moon_recipe.js'] = 'efn/recipes/add_crimson_moon.js'
    m['recipes/additions/efn/duskfire_armor_addition.js'] = 'efn/recipes/add_duskfire_armor.js'
    m['recipes/additions/efn/duskfire_recipe.js'] = 'efn/recipes/add_duskfire.js'
    m['recipes/additions/efn/efn_ruinfighter_upgrade.js'] = 'efn/recipes/add_ruinfighter_upgrade.js'
    m['recipes/additions/efn/empress_shortblade_recipe.js'] = 'efn/recipes/add_empress_shortblade.js'
    m['recipes/additions/efn/exsilium_gladius_recipe.js'] = 'efn/recipes/add_exsilium_gladius.js'
    m['recipes/additions/efn/feral_claw_recipe.js'] = 'efn/recipes/add_feral_claw.js'
    m['recipes/additions/efn/meen_spear_recipe.js'] = 'efn/recipes/add_meen_spear.js'
    m['recipes/additions/efn/ruins_greatsword_recipe.js'] = 'efn/recipes/add_ruins_greatsword.js'
    m['recipes/additions/efn/sword_of_pioneer_recipe.js'] = 'efn/recipes/add_sword_of_pioneer.js'
    m['recipes/additions/efn/yamato_forging.js'] = 'efn/recipes/add_yamato_forging.js'
    
    # epicfight additions
    m['recipes/additions/epicfight/add_uchigatana.js'] = 'epicfight/recipes/add_uchigatana.js'
    m['recipes/additions/epicfight/epicfight_weapons_recipes.js'] = 'epicfight/recipes/add_epicfight_weapons.js'
    
    # epic_stats additions
    m['recipes/additions/epic_stats/lost_book_recipe.js'] = 'originstats/recipes/add_lost_book.js'
    
    # ironchest additions
    m['recipes/additions/ironchest/add_ironchests.js'] = 'ironchest/recipes/add_ironchests.js'
    
    # kubejs additions
    m['recipes/additions/kubejs/brn_recipe.js'] = 'kubejs/recipes/add_brn_recipe.js'
    m['recipes/additions/kubejs/nidg_recipe.js'] = 'kubejs/recipes/add_nidg_recipe.js'
    
    # lord additions
    m['recipes/additions/lord/lord_hiring_items_recipes.js'] = 'humancompanions/recipes/add_lord_hiring_items.js'
    
    # minecraft additions
    m['recipes/additions/minecraft/bone_meal_custom_recipe.js'] = 'minecraft/recipes/add_bone_meal_custom.js'
    m['recipes/additions/minecraft/crafting/equipment/add_gold_armor.js'] = 'minecraft/recipes/add_gold_armor.js'
    m['recipes/additions/minecraft/crafting/equipment/add_leather_armor.js'] = 'minecraft/recipes/add_leather_armor.js'
    m['recipes/additions/minecraft/crafting/equipment/add_soldier_armor_recipes.js'] = 'minecraft/recipes/add_soldier_armor.js'
    m['recipes/additions/minecraft/crafting/equipment/add_soldier_swords_recipes.js'] = 'minecraft/recipes/add_soldier_swords.js'
    m['recipes/additions/minecraft/crafting/equipment/add_unequipable_iron_armor.js'] = 'minecraft/recipes/add_unequipable_iron_armor.js'
    m['recipes/additions/minecraft/crafting/equipment/armord/diamond_armor_nidg.js'] = 'minecraft/recipes/add_diamond_armor_nidg.js'
    m['recipes/additions/minecraft/crafting/food/bread_recipe.js'] = 'minecraft/recipes/add_bread.js'
    m['recipes/additions/minecraft/crafting/food/cheeseburger_recipe.js'] = 'minecraft/recipes/add_cheeseburger.js'
    m['recipes/additions/minecraft/crafting/food/cookie_recipe.js'] = 'minecraft/recipes/add_cookie.js'
    m['recipes/additions/minecraft/crafting/food/mushroom_stew_recipe.js'] = 'minecraft/recipes/add_mushroom_stew.js'
    m['recipes/additions/minecraft/crafting/others/add_custom_anvil.js'] = 'minecraft/recipes/add_custom_anvil.js'
    m['recipes/additions/minecraft/crafting/others/add_custom_ore_recipes.js'] = 'minecraft/recipes/add_custom_ore_recipes.js'
    m['recipes/additions/minecraft/crafting/others/add_custom_watering_can.js'] = 'minecraft/recipes/add_custom_watering_can.js'
    m['recipes/additions/minecraft/crafting/others/add_dragon_egg.js'] = 'minecraft/recipes/add_dragon_egg.js'
    m['recipes/additions/minecraft/crafting/others/add_enchanted_book_recipes.js'] = 'minecraft/recipes/add_enchanted_book_recipes.js'
    m['recipes/additions/minecraft/crafting/others/add_ghast_tear.js'] = 'minecraft/recipes/add_ghast_tear.js'
    m['recipes/additions/minecraft/crafting/others/add_stonecutter_manual.js'] = 'minecraft/recipes/add_stonecutter_manual.js'
    m['recipes/additions/minecraft/crafting/others/add_tool_leveling_table.js'] = 'toolleveling/recipes/add_tool_leveling_table.js'
    m['recipes/additions/minecraft/crafting/others/arrow_recipe.js'] = 'minecraft/recipes/add_arrow.js'
    m['recipes/additions/minecraft/crafting/others/enchant_golden_apple.js'] = 'minecraft/recipes/add_enchant_golden_apple.js'
    m['recipes/additions/minecraft/crafting/resources/milk_to_slimeball.js'] = 'minecraft/recipes/add_milk_to_slimeball.js'
    m['recipes/additions/minecraft/crafting/resources/ore/add_iron_from_copper.js'] = 'minecraft/recipes/add_iron_from_copper.js'
    m['recipes/additions/minecraft/crafting/resources/ore/add_netherite_ingot.js'] = 'minecraft/recipes/add_netherite_ingot.js'
    m['recipes/additions/minecraft/crafting/resources/ore/add_netherite_template.js'] = 'minecraft/recipes/add_netherite_template.js'
    m['recipes/additions/minecraft/crafting/resources/ore/diamond_alchemy.js'] = 'minecraft/recipes/add_diamond_alchemy.js'
    m['recipes/additions/minecraft/crafting/resources/ore/gold_alchemy.js'] = 'minecraft/recipes/add_gold_alchemy.js'
    m['recipes/additions/minecraft/crafting/resources/other/add_leather.js'] = 'minecraft/recipes/add_leather.js'
    m['recipes/additions/minecraft/crafting/resources/other/gravel_to_flint.js'] = 'minecraft/recipes/add_gravel_to_flint.js'
    m['recipes/additions/minecraft/stonecutter/others/add_gear_recycling.js'] = 'minecraft/recipes/add_gear_recycling.js'
    
    # moblassos additions
    m['recipes/additions/moblassos/add_diamond_lasso.js'] = 'moblassos/recipes/add_diamond_lasso.js'
    m['recipes/additions/moblassos/add_golden_lasso.js'] = 'moblassos/recipes/add_golden_lasso.js'
    
    # others additions
    m['recipes/additions/others/add_unbreakable_uchigatana.js'] = 'epicfight/recipes/add_unbreakable_uchigatana.js'
    
    # p1nero_bow additions
    m['recipes/additions/p1nero_bow/mortis_bow_recipe.js'] = 'p1nero_bow/recipes/add_mortis_bow.js'
    
    # petting additions
    m['recipes/additions/petting/add_golden_wheat.js'] = 'petting/recipes/add_golden_wheat.js'
    
    # potionring additions
    m['recipes/additions/potionring/add_ring_of_fire_resistance.js'] = 'potionring/recipes/add_ring_of_fire_resistance.js'
    m['recipes/additions/potionring/add_ring_of_night_vision.js'] = 'potionring/recipes/add_ring_of_night_vision.js'
    m['recipes/additions/potionring/add_ring_of_regeneration.js'] = 'potionring/recipes/add_ring_of_regeneration.js'
    m['recipes/additions/potionring/add_ring_of_resistance.js'] = 'potionring/recipes/add_ring_of_resistance.js'
    m['recipes/additions/potionring/add_ring_of_strength.js'] = 'potionring/recipes/add_ring_of_strength.js'
    m['recipes/additions/potionring/add_ring_of_water_breathing.js'] = 'potionring/recipes/add_ring_of_water_breathing.js'
    
    # rlovelyr additions
    m['recipes/additions/rlovelyr/add_robot_core.js'] = 'rlovelyr/recipes/add_robot_core.js'
    
    # rpg_health_system additions
    m['recipes/additions/rpg_health_system/add_life_crystal.js'] = 'rpg_health_system/recipes/add_life_crystal.js'
    
    # waystones additions
    m['recipes/additions/waystones/add_warp_stone.js'] = 'waystones/recipes/add_warp_stone.js'
    
    # wom additions
    m['recipes/additions/wom/add_demon_seal.js'] = 'wom/recipes/add_demon_seal.js'
    m['recipes/additions/wom/add_eternal_fire_arcane.js'] = 'wom/recipes/add_eternal_fire_arcane.js'
    m['recipes/additions/wom/agony_recipe.js'] = 'wom/recipes/add_agony.js'
    m['recipes/additions/wom/antitheus_recipe.js'] = 'wom/recipes/add_antitheus.js'
    m['recipes/additions/wom/cursed_masks.js'] = 'wom/recipes/add_cursed_masks.js'
    m['recipes/additions/wom/ender_blaster_recipe.js'] = 'wom/recipes/add_ender_blaster.js'
    m['recipes/additions/wom/gesetz_recipe.js'] = 'wom/recipes/add_gesetz.js'
    m['recipes/additions/wom/herrscher_recipe.js'] = 'wom/recipes/add_herrscher.js'
    m['recipes/additions/wom/moonless_recipe.js'] = 'wom/recipes/add_moonless.js'
    m['recipes/additions/wom/ruine_recipe.js'] = 'wom/recipes/add_ruine.js'
    m['recipes/additions/wom/tormented_mind_recipe.js'] = 'wom/recipes/add_tormented_mind.js'
    m['recipes/additions/wom/wom_netherite_addition.js'] = 'wom/recipes/add_wom_netherite.js'
    m['recipes/additions/wom/wom_weapons_recipes.js'] = 'wom/recipes/add_wom_weapons.js'
    
    # wukong additions
    m['recipes/additions/wukong/add_wukong_weapon.js'] = 'wukong/recipes/add_wukong_weapon.js'
    
    # Removals
    m['recipes/removals/remove_edit_enchanting.js'] = 'disenchantment/recipes/remove_edit_enchanting.js'
    m['recipes/removals/remove_tool_leveling_table.js'] = 'toolleveling/recipes/remove_tool_leveling_table.js'
    m['recipes/removals/remove_moblassos.js'] = 'moblassos/recipes/remove_moblassos.js'
    m['recipes/removals/cdmoveset/remove_cdmoveset_weapons.js'] = 'cdmoveset/recipes/remove_cdmoveset_weapons.js'
    m['recipes/removals/cobblefordays/remove_cobblefordays.js'] = 'cobblefordays/recipes/remove_cobblefordays.js'
    m['recipes/removals/dungeons_and_combat/remove_dac.js'] = 'dungeons_and_combat/recipes/remove_dac.js'
    m['recipes/removals/epic_mercenary/remove_epic_mercenary.js'] = 'epic_mercenary/recipes/remove_epic_mercenary.js'
    m['recipes/removals/epic_stats/remove_lost_book.js'] = 'originstats/recipes/remove_lost_book.js'
    m['recipes/removals/general/remove_bountiful_recipes.js'] = 'bountiful/recipes/remove_bountiful_recipes.js'
    m['recipes/removals/general/remove_by_modid.js'] = 'general/recipes/remove_by_modid.js'
    m['recipes/removals/general/remove_mod_conflicts.js'] = 'general/recipes/remove_mod_conflicts.js'
    m['recipes/removals/improvableskills/remove_skill_enchant.js'] = 'improvableskills/recipes/remove_skill_enchant.js'
    m['recipes/removals/ironchest/remove_ironchests.js'] = 'ironchest/recipes/remove_ironchests.js'
    m['recipes/removals/legendary_monsters/scythe_removal.js'] = 'legendary_monsters/recipes/remove_scythe.js'
    m['recipes/removals/minecraft/arrow_removal.js'] = 'minecraft/recipes/remove_arrow.js'
    m['recipes/removals/minecraft/bone_meal_removal.js'] = 'minecraft/recipes/remove_bone_meal.js'
    m['recipes/removals/minecraft/bread_removal.js'] = 'minecraft/recipes/remove_bread.js'
    m['recipes/removals/minecraft/cookie_removal.js'] = 'minecraft/recipes/remove_cookie.js'
    m['recipes/removals/minecraft/diamond_armor_removal.js'] = 'minecraft/recipes/remove_diamond_armor.js'
    m['recipes/removals/minecraft/golden_carrot_removal.js'] = 'minecraft/recipes/remove_golden_carrot.js'
    m['recipes/removals/minecraft/gold_armor_removal.js'] = 'minecraft/recipes/remove_gold_armor.js'
    m['recipes/removals/minecraft/mushroom_stew_removal.js'] = 'minecraft/recipes/remove_mushroom_stew.js'
    m['recipes/removals/minecraft/potato_cooking_removal.js'] = 'minecraft/recipes/remove_potato_cooking.js'
    m['recipes/removals/minecraft/remove_armor_trims.js'] = 'minecraft/recipes/remove_armor_trims.js'
    m['recipes/removals/petting/remove_petting.js'] = 'petting/recipes/remove_petting.js'
    m['recipes/removals/playerstats/remove_playerstate.js'] = 'playerstats/recipes/remove_playerstats.js'
    m['recipes/removals/potionrings2/remove_potion_rings.js'] = 'potionrings2/recipes/remove_potion_rings.js'
    m['recipes/removals/wom/remove_wom_loot.js'] = 'wom/recipes/remove_wom_loot.js'
    m['recipes/removals/wom/wom_netherite_removal.js'] = 'wom/recipes/remove_wom_netherite.js'
    
    return m

def validate_hierarchy(root_dir):
    """
    Kiểm tra cấu trúc thư mục sau khi quy hoạch:
    - Không có khoảng trắng (' ')
    - Không có ký tự tiếng Việt có dấu
    - Cấu trúc: root / <mod_name> / <category> / <file.js>
    """
    errors = []
    if not os.path.exists(root_dir):
        return errors
        
    for r, d, fs in os.walk(root_dir):
        for f in fs:
            if not (f.endswith('.js') or f.endswith('.py')):
                continue
            full_path = os.path.join(r, f)
            rel = os.path.relpath(full_path, root_dir)
            parts = rel.replace('\\', '/').split('/')
            
            # Kiểm tra khoảng trắng
            if ' ' in rel:
                errors.append(f"[SPACE ERROR] Đường dẫn chứa khoảng trắng: '{rel}'")
            
            # Kiểm tra tiếng Việt / ký tự không phải ASCII
            try:
                rel.encode('ascii')
            except UnicodeEncodeError:
                errors.append(f"[CHARSET ERROR] Chứa ký tự có dấu / non-ascii: '{rel}'")
                
            # Kiểm tra độ sâu phân cấp tối thiểu: mod / category / file
            if parts[0] != 'disabled' and len(parts) < 3:
                errors.append(f"[DEPTH ERROR] Chưa đủ 3 cấp (<mod>/<category>/<file>): '{rel}'")
                
    return errors

def run_migration(dry_run=True):
    print("=" * 70)
    print("🚀 KUBEJS ARCHITECTURE ORGANIZER & MIGRATION")
    print(f"Chế độ: {'[DRY-RUN - Xem trước, chưa sửa file]' if dry_run else '[APPLY - Thực thi di chuyển thật]'}")
    print("=" * 70)
    
    tasks = [
        ('startup_scripts', STARTUP_DIR, build_startup_mapping()),
        ('server_scripts', SERVER_DIR, build_server_mapping()),
    ]
    
    total_found = 0
    total_mapped = 0
    total_unmapped = 0
    
    for section_name, base_path, mapping in tasks:
        print(f"\n📂 Đang quét: {section_name}")
        if not os.path.exists(base_path):
            print(f"  ⚠️ Không tìm thấy thư mục: {base_path}")
            continue
            
        current_files = []
        for r, d, fs in os.walk(base_path):
            for f in fs:
                if f.endswith('.js') or f.endswith('.py') or f.endswith('.txt'):
                    if f.endswith('jsconfig.json'): continue
                    rel = os.path.relpath(os.path.join(r, f), base_path).replace('\\', '/')
                    current_files.append(rel)
                    
        total_found += len(current_files)
        
        # Kiểm tra file chưa được map
        for f in current_files:
            if f in mapping:
                target = mapping[f]
                total_mapped += 1
                if dry_run:
                    print(f"  [MAP] {f}")
                    print(f"     -> {target}")
                else:
                    src_full = os.path.join(base_path, f.replace('/', os.sep))
                    dst_full = os.path.join(base_path, target.replace('/', os.sep))
                    os.makedirs(os.path.dirname(dst_full), exist_ok=True)
                    shutil.move(src_full, dst_full)
                    print(f"  ✅ Moved: {f} -> {target}")
            else:
                total_unmapped += 1
                print(f"  ⚠️ [UNMAPPED] Không tìm thấy ánh xạ cho: {f}")
                
    # Dọn dẹp thư mục rỗng sau khi apply
    if not dry_run:
        print("\n🧹 Đang dọn dẹp các thư mục rỗng cũ...")
        for _, base_path, _ in tasks:
            if not os.path.exists(base_path): continue
            for r, d, _ in list(os.walk(base_path, topdown=False)):
                for folder in d:
                    fp = os.path.join(r, folder)
                    try:
                        if not os.listdir(fp):
                            os.rmdir(fp)
                    except:
                        pass
        print("✨ Hoàn tất di chuyển và dọn dẹp!")

    print("\n" + "=" * 70)
    print(f"📊 BÁO CÁO TỔNG QUAN:")
    print(f"  - Tổng số file phát hiện: {total_found}")
    print(f"  - Số file được ánh xạ chuẩn: {total_mapped}")
    print(f"  - Số file chưa được ánh xạ: {total_unmapped}")
    print("=" * 70)
    
    if dry_run:
        print("\n👉 Đây là chế độ DRY-RUN. Không có bất kỳ file nào bị di chuyển hay xóa.")
        print("👉 Để thực thi thật, chạy lệnh: python kubejs_organizer.py --apply")

if __name__ == '__main__':
    parser = argparse.ArgumentParser(description="KubeJS Structure Organizer")
    parser.add_argument('--apply', action='store_true', help="Thực hiện di chuyển file thật")
    parser.add_argument('--validate', action='store_true', help="Chỉ kiểm tra tính hợp lệ của cây thư mục")
    args = parser.parse_args()
    
    if args.validate:
        print("🔍 Đang kiểm tra tính hợp lệ cấu trúc KubeJS...")
        errs = validate_hierarchy(STARTUP_DIR) + validate_hierarchy(SERVER_DIR)
        if not errs:
            print("🎉 Tuyệt vời! Cấu trúc 100% chuẩn: không khoảng trắng, không tiếng Việt, đúng 3 cấp!")
        else:
            print(f"❌ Phát hiện {len(errs)} lỗi vi phạm quy chuẩn:")
            for e in errs:
                print(" ", e)
    elif args.apply:
        run_migration(dry_run=False)
    else:
        run_migration(dry_run=True)
