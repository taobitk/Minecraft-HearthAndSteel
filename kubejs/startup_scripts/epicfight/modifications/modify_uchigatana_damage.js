// Startup Script: Raise epicfight:uchigatana total displayed attack damage to 10 (1 player base + 9 weapon modifier).
ItemEvents.modification(event => {
    event.modify('epicfight:uchigatana', item => {
        item.attackDamage = 9.0;
    });
});
