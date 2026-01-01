// Game State
const gameState = {
    player: null,
    floor: [],
    currentFloor: 1,
    currentRoom: null,
    gameActive: false,
    inCombat: false,
    turns: 0,
    floorSize: 7,
    directions: {
        'north': { dx: 0, dy: -1 },
        'south': { dx: 0, dy: 1 },
        'east': { dx: 1, dy: 0 },
        'west': { dx: -1, dy: 0 }
    }
};

// Battle Images - LOCAL ASSETS
const battleImages = {
    warrior: 'assets/warrior.png',
    mage: 'assets/mage.png',
    archer: 'assets/archer.png',
    paladin: 'assets/paladin.png',
    druid: 'assets/druid.png',
    rogue: 'assets/rogue.png',
    necromancer: 'assets/necromancer.png',
    skeleton: 'assets/skeleton.png',
    goblin: 'assets/goblin.png',
    kobold: 'assets/kobold.png',
    orc: 'assets/orc.png',
    wizard: 'assets/wizard.png'
};

// Fallback icons if images don't load
const iconFallbacks = {
    warrior: 'fas fa-shield-alt',
    mage: 'fas fa-hat-wizard',
    archer: 'fas fa-bow-arrow',
    paladin: 'fas fa-hands-praying',
    druid: 'fas fa-leaf',
    rogue: 'fas fa-user-ninja',
    necromancer: 'fas fa-skull',
    skeleton: 'fas fa-skull',
    goblin: 'fas fa-ghost',
    kobold: 'fas fa-dragon',
    orc: 'fas fa-fist-raised',
    wizard: 'fas fa-hat-wizard'
};

// Character Classes
const characterClasses = {
    warrior: { 
        hp: 150, 
        str: 120, 
        dex: 80, 
        int: 60, 
        damage: 25, 
        defense: 100,
        color: '#4a3aff'
    },
    mage: { 
        hp: 100, 
        str: 60, 
        dex: 90, 
        int: 150, 
        damage: 35, 
        defense: 60,
        color: '#9b59b6'
    },
    archer: { 
        hp: 120, 
        str: 80, 
        dex: 140, 
        int: 80, 
        damage: 30, 
        defense: 70,
        color: '#3498db'
    },
    paladin: { 
        hp: 140, 
        str: 110, 
        dex: 70, 
        int: 90, 
        damage: 22, 
        defense: 120,
        color: '#f1c40f'
    },
    druid: { 
        hp: 125, 
        str: 85, 
        dex: 95, 
        int: 130, 
        damage: 28, 
        defense: 85,
        color: '#27ae60'
    },
    rogue: { 
        hp: 110, 
        str: 90, 
        dex: 150, 
        int: 100, 
        damage: 32, 
        defense: 65,
        color: '#e74c3c'
    },
    necromancer: { 
        hp: 95, 
        str: 55, 
        dex: 85, 
        int: 160, 
        damage: 38, 
        defense: 55,
        color: '#2c3e50'
    }
};

// Enemy Types
const enemyTypes = {
    kobold: { hp: 50, damage: 10, defense: 25, color: '#d35400' },
    goblin: { hp: 60, damage: 12, defense: 30, color: '#27ae60' },
    skeleton: { hp: 80, damage: 15, defense: 40, color: '#7f8c8d' },
    orc: { hp: 120, damage: 20, defense: 60, color: '#c0392b' },
    wizard: { hp: 150, damage: 25, defense: 70, color: '#8e44ad' }
};

// Initialize Game
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    preloadBattleImages();
    showCharacterCreation();
});

// Preload battle images
function preloadBattleImages() {
    Object.entries(battleImages).forEach(([key, src]) => {
        const img = new Image();
        img.onload = () => {
            console.log(`Loaded battle image: ${key}`);
        };
        img.onerror = () => {
            console.warn(`Failed to load battle image: ${key} at ${src}`);
        };
        img.src = src;
    });
}

// Get battle image or fallback
function getBattleImage(type) {
    // Try to use local PNG first
    if (battleImages[type]) {
        return `<img src="${battleImages[type]}" alt="${type}" class="battle-character-img" 
                onerror="this.onerror=null; this.outerHTML='<i class=\'${iconFallbacks[type] || 'fas fa-user'}\'></i>'">`;
    }
    // Fallback to icon
    return `<i class="${iconFallbacks[type] || 'fas fa-user'}"></i>`;
}

function setupEventListeners() {
    // Class selection
    document.querySelectorAll('.class-card').forEach(card => {
        card.addEventListener('click', () => {
            document.querySelectorAll('.class-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
        });
    });

    // Start game button
    document.getElementById('start-game').addEventListener('click', startGame);
    
    // Control buttons
    document.getElementById('show-map').addEventListener('click', showFullMap);
    document.getElementById('show-stats').addEventListener('click', showPlayerStats);
    document.getElementById('new-game').addEventListener('click', resetGame);
    document.getElementById('close-map').addEventListener('click', () => {
        document.getElementById('full-map-modal').style.display = 'none';
    });

    // Keyboard controls
    document.addEventListener('keydown', handleKeyPress);
}

function showCharacterCreation() {
    document.getElementById('character-modal').style.display = 'flex';
    document.getElementById('player-name').focus();
}

function startGame() {
    const playerName = document.getElementById('player-name').value.trim();
    const selectedClass = document.querySelector('.class-card.selected');
    
    if (!playerName) {
        showMessage('Please enter a name for your character!', 'error');
        return;
    }
    
    if (!selectedClass) {
        showMessage('Please select a character class!', 'error');
        return;
    }
    
    const charClass = selectedClass.dataset.class;
    createPlayer(playerName, charClass);
    document.getElementById('character-modal').style.display = 'none';
    
    gameState.gameActive = true;
    generateFloor();
    updateDisplay();
    showMessage(`Welcome ${playerName} the ${charClass}! Find the key and unlock the door to advance.`);
}

function createPlayer(name, charClass) {
    const stats = characterClasses[charClass];
    gameState.player = {
        name,
        class: charClass,
        maxHp: stats.hp,
        currentHp: stats.hp,
        strength: stats.str,
        dexterity: stats.dex,
        intelligence: stats.int,
        damage: stats.damage,
        defense: stats.defense,
        keys: 0,
        potions: 2,
        x: 0,
        y: 0,
        color: stats.color
    };
}

function generateFloor() {
    const size = gameState.floorSize;
    gameState.floor = [];
    
    // Create grid
    for (let y = 0; y < size; y++) {
        const row = [];
        for (let x = 0; x < size; x++) {
            const room = {
                x,
                y,
                visited: false,
                enemy: null,
                hasKey: false,
                hasPotion: false,
                hasDoor: false,
                doorUnlocked: false
            };
            row.push(room);
        }
        gameState.floor.push(row);
    }
    
    // Start player in center
    const center = Math.floor(size / 2);
    gameState.currentRoom = gameState.floor[center][center];
    gameState.currentRoom.visited = true;
    gameState.player.x = center;
    gameState.player.y = center;
    
    // Place door in random location
    let doorX, doorY;
    do {
        doorX = Math.floor(Math.random() * size);
        doorY = Math.floor(Math.random() * size);
    } while (doorX === center && doorY === center);
    
    gameState.floor[doorY][doorX].hasDoor = true;
    
    // Place key in random location
    let keyX, keyY;
    do {
        keyX = Math.floor(Math.random() * size);
        keyY = Math.floor(Math.random() * size);
    } while ((keyX === center && keyY === center) || (keyX === doorX && keyY === doorY));
    
    gameState.floor[keyY][keyX].hasKey = true;
    
    // Place enemies (3-5 enemies per floor)
    const numEnemies = 3 + Math.floor(Math.random() * 3);
    const enemyPool = ['kobold', 'goblin', 'skeleton', 'orc'];
    
    for (let i = 0; i < numEnemies; i++) {
        let enemyX, enemyY;
        do {
            enemyX = Math.floor(Math.random() * size);
            enemyY = Math.floor(Math.random() * size);
        } while (
            (enemyX === center && enemyY === center) ||
            (enemyX === doorX && enemyY === doorY) ||
            (enemyX === keyX && keyY === doorY) ||
            gameState.floor[enemyY][enemyX].enemy
        );
        
        const enemyType = enemyPool[Math.floor(Math.random() * enemyPool.length)];
        gameState.floor[enemyY][enemyX].enemy = {
            type: enemyType,
            ...enemyTypes[enemyType],
            currentHp: enemyTypes[enemyType].hp,
            defeated: false
        };
    }
    
    // Place potions (2-3 per floor)
    const numPotions = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < numPotions; i++) {
        let potionX, potionY;
        do {
            potionX = Math.floor(Math.random() * size);
            potionY = Math.floor(Math.random() * size);
        } while (
            (potionX === center && potionY === center) ||
            (potionX === doorX && potionY === doorY) ||
            (potionX === keyX && potionY === keyY) ||
            gameState.floor[potionY][potionX].enemy ||
            gameState.floor[potionY][potionX].hasPotion
        );
        
        gameState.floor[potionY][potionX].hasPotion = true;
    }
}

function updateDisplay() {
    // Update player info
    document.getElementById('player-name-display').textContent = gameState.player.name;
    document.getElementById('player-class-display').textContent = gameState.player.class;
    document.getElementById('player-hp-display').textContent = 
        `${gameState.player.currentHp}/${gameState.player.maxHp}`;
    document.getElementById('player-str-display').textContent = gameState.player.strength;
    document.getElementById('player-dex-display').textContent = gameState.player.dexterity;
    document.getElementById('player-int-display').textContent = gameState.player.intelligence;
    
    // Update inventory
    document.getElementById('key-count').textContent = gameState.player.keys;
    document.getElementById('potion-count').textContent = gameState.player.potions;
    
    // Update game info
    document.getElementById('current-floor').textContent = gameState.currentFloor;
    document.getElementById('turn-counter').textContent = gameState.turns;
    
    // Update map
    updateMap();
    
    // Update room display
    updateRoomDisplay();
}

function updateMap() {
    const map = document.getElementById('game-map');
    const size = gameState.floorSize;
    
    // Clear map
    map.innerHTML = '';
    map.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    
    // Create map cells
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const room = gameState.floor[y][x];
            const cell = document.createElement('div');
            cell.className = 'map-cell';
            
            // Add room number
            const roomNum = y * size + x + 1;
            cell.textContent = roomNum;
            
            // Add player
            if (x === gameState.player.x && y === gameState.player.y) {
                cell.classList.add('player');
                cell.textContent = 'P';
            }
            // Add visited
            else if (room.visited) {
                cell.classList.add('visited');
                
                if (room.enemy && !room.enemy.defeated) {
                    cell.classList.add('enemy');
                    cell.textContent = 'E';
                } else if (room.hasDoor) {
                    cell.classList.add('door');
                    cell.textContent = 'D';
                } else if (room.hasKey) {
                    cell.classList.add('key');
                    cell.textContent = 'K';
                } else if (room.hasPotion) {
                    cell.classList.add('potion');
                    cell.textContent = 'H';
                }
            }
            
            map.appendChild(cell);
        }
    }
}

function updateRoomDisplay() {
    const room = gameState.currentRoom;
    const roomContent = document.getElementById('room-content');
    
    let content = '';
    
    if (room.enemy && !room.enemy.defeated) {
        content += `<div class="room-item enemy-present">
            <i class="fas fa-skull-crossbones"></i>
            <strong>A ${room.enemy.type} blocks your path!</strong>
            <br><small>HP: ${room.enemy.currentHp}/${room.enemy.hp}</small>
        </div>`;
    }
    
    if (room.hasKey) {
        content += `<div class="room-item key-present">
            <i class="fas fa-key"></i>
            <strong>A glowing key lies on the ground!</strong>
        </div>`;
    }
    
    if (room.hasPotion) {
        content += `<div class="room-item potion-present">
            <i class="fas fa-wine-bottle"></i>
            <strong>A health potion sits on a pedestal!</strong>
        </div>`;
    }
    
    if (room.hasDoor) {
        if (room.doorUnlocked) {
            content += `<div class="room-item door-unlocked">
                <i class="fas fa-door-open"></i>
                <strong>An unlocked door leads to the next floor!</strong>
            </div>`;
        } else {
            content += `<div class="room-item door-locked">
                <i class="fas fa-door-closed"></i>
                <strong>A locked door bars your way.</strong>
            </div>`;
        }
    }
    
    if (!room.enemy && !room.hasKey && !room.hasPotion && !room.hasDoor) {
        content += `<div class="room-item empty">
            <i class="fas fa-home"></i>
            <strong>The room is empty.</strong>
        </div>`;
    }
    
    // Add room description
    const roomNum = room.y * gameState.floorSize + room.x + 1;
    document.getElementById('current-room').textContent = roomNum;
    
    roomContent.innerHTML = content;
}

function handleKeyPress(e) {
    if (!gameState.gameActive || gameState.inCombat) return;
    
    let direction = null;
    
    switch(e.key.toLowerCase()) {
        case 'w':
        case 'arrowup':
            direction = 'north';
            break;
        case 's':
        case 'arrowdown':
            direction = 'south';
            break;
        case 'a':
        case 'arrowleft':
            direction = 'west';
            break;
        case 'd':
        case 'arrowright':
            direction = 'east';
            break;
        case ' ':
            if (gameState.currentRoom.enemy && !gameState.currentRoom.enemy.defeated) {
                startCombat();
            }
            break;
        case 'e':
            pickUpItem();
            break;
        case 'q':
            useDoor();
            break;
        case 'p':
            usePotion();
            break;
    }
    
    if (direction) {
        movePlayer(direction);
    }
}

function movePlayer(direction) {
    const dir = gameState.directions[direction];
    const newX = gameState.player.x + dir.dx;
    const newY = gameState.player.y + dir.dy;
    
    // Check bounds
    if (newX < 0 || newX >= gameState.floorSize || 
        newY < 0 || newY >= gameState.floorSize) {
        showMessage("You can't go that way!", 'warning');
        return;
    }
    
    // Move player
    gameState.player.x = newX;
    gameState.player.y = newY;
    gameState.currentRoom = gameState.floor[newY][newX];
    
    // Mark as visited
    if (!gameState.currentRoom.visited) {
        gameState.currentRoom.visited = true;
    }
    
    gameState.turns++;
    
    // Check for enemy
    if (gameState.currentRoom.enemy && !gameState.currentRoom.enemy.defeated) {
        showMessage(`A ${gameState.currentRoom.enemy.type} blocks your path!`, 'warning');
    }
    
    updateDisplay();
}

function pickUpItem() {
    const room = gameState.currentRoom;
    
    if (room.hasKey) {
        gameState.player.keys++;
        room.hasKey = false;
        showMessage('You picked up a key!', 'success');
        updateDisplay();
    } else if (room.hasPotion) {
        gameState.player.potions++;
        room.hasPotion = false;
        showMessage('You picked up a health potion!', 'success');
        updateDisplay();
    } else {
        showMessage('There is nothing to pick up here.', 'info');
    }
}

function usePotion() {
    if (gameState.player.potions === 0) {
        showMessage('You have no health potions!', 'error');
        return;
    }
    
    if (gameState.player.currentHp === gameState.player.maxHp) {
        showMessage('You are already at full health!', 'warning');
        return;
    }
    
    gameState.player.potions--;
    const healAmount = 50;
    const oldHp = gameState.player.currentHp;
    gameState.player.currentHp = Math.min(
        gameState.player.maxHp, 
        gameState.player.currentHp + healAmount
    );
    const actualHeal = gameState.player.currentHp - oldHp;
    
    showMessage(`You drink a health potion and recover ${actualHeal} HP!`, 'success');
    updateDisplay();
}

function useDoor() {
    const room = gameState.currentRoom;
    
    if (!room.hasDoor) {
        showMessage('There is no door here!', 'error');
        return;
    }
    
    if (!room.doorUnlocked) {
        if (gameState.player.keys === 0) {
            showMessage('The door is locked! You need a key!', 'warning');
            return;
        }
        
        gameState.player.keys--;
        room.doorUnlocked = true;
        showMessage('You unlock the door with a key!', 'success');
        updateDisplay();
        return;
    }
    
    // Advance to next floor
    gameState.currentFloor++;
    gameState.player.keys = 0;
    
    // Heal player between floors
    const healAmount = Math.floor(gameState.player.maxHp / 2);
    gameState.player.currentHp = Math.min(
        gameState.player.maxHp,
        gameState.player.currentHp + healAmount
    );
    
    showMessage(`You advance to Floor ${gameState.currentFloor}! You rest and recover ${healAmount} HP.`, 'success');
    
    generateFloor();
    updateDisplay();
}

function startCombat() {
    const enemy = gameState.currentRoom.enemy;
    if (!enemy || enemy.defeated) return;
    
    gameState.inCombat = true;
    
    // Update displays
    document.getElementById('combat-display').style.display = 'block';
    document.getElementById('room-content').style.display = 'none';
    
    // Set battle images
    document.getElementById('player-image').innerHTML = getBattleImage(gameState.player.class);
    document.getElementById('enemy-image').innerHTML = getBattleImage(enemy.type);
    
    // Update health displays
    document.getElementById('player-hp-text').textContent = 
        `${gameState.player.currentHp}/${gameState.player.maxHp}`;
    document.getElementById('enemy-hp-text').textContent = 
        `${enemy.currentHp}/${enemy.hp}`;
    
    // Update health bars
    updateHealthBars();
    
    // Create combat actions
    createCombatActions();
    
    // Add to combat log
    addToCombatLog(`Battle begins with ${enemy.type}!`);
}

function createCombatActions() {
    const actionsDiv = document.getElementById('combat-actions');
    actionsDiv.innerHTML = '';
    
    const actions = [
        { id: 'attack', text: 'Attack', icon: 'fas fa-sword' },
        { id: 'defend', text: 'Defend', icon: 'fas fa-shield-alt' },
        { id: 'potion', text: 'Use Potion', icon: 'fas fa-wine-bottle' },
        { id: 'run', text: 'Run Away', icon: 'fas fa-running' }
    ];
    
    // Add class-specific abilities
    const classAbilities = {
        warrior: [
            { id: 'bash', text: 'Bash', icon: 'fas fa-hammer' },
            { id: 'whirlwind', text: 'Whirlwind', icon: 'fas fa-wind' }
        ],
        mage: [
            { id: 'magic-missile', text: 'Magic Missile', icon: 'fas fa-bolt' },
            { id: 'fireball', text: 'Fireball', icon: 'fas fa-fire' }
        ],
        archer: [
            { id: 'magic-arrow', text: 'Magic Arrow', icon: 'fas fa-bullseye' },
            { id: 'exploding-arrow', text: 'Exploding Arrow', icon: 'fas fa-bomb' }
        ],
        paladin: [
            { id: 'holy-bolt', text: 'Holy Bolt', icon: 'fas fa-bolt' },
            { id: 'blessed-hammer', text: 'Blessed Hammer', icon: 'fas fa-hammer' }
        ],
        druid: [
            { id: 'firestorm', text: 'Firestorm', icon: 'fas fa-fire' },
            { id: 'twister', text: 'Twister', icon: 'fas fa-tornado' }
        ],
        rogue: [
            { id: 'blade-fury', text: 'Blade Fury', icon: 'fas fa-knife' },
            { id: 'backstab', text: 'Backstab', icon: 'fas fa-user-ninja' }
        ],
        necromancer: [
            { id: 'poison-dagger', text: 'Poison Dagger', icon: 'fas fa-skull' },
            { id: 'bone-spear', text: 'Bone Spear', icon: 'fas fa-bone' }
        ]
    };
    
    const abilities = classAbilities[gameState.player.class] || [];
    
    // Create action buttons
    [...actions, ...abilities].forEach(action => {
        const button = document.createElement('button');
        button.className = 'combat-action';
        button.innerHTML = `<i class="${action.icon}"></i> ${action.text}`;
        button.addEventListener('click', () => performCombatAction(action.id));
        actionsDiv.appendChild(button);
    });
}

function performCombatAction(action) {
    const enemy = gameState.currentRoom.enemy;
    if (!enemy) return;
    
    let playerDamage = 0;
    let enemyDamage = 0;
    let message = '';
    
    // Basic attack
    if (action === 'attack') {
        playerDamage = gameState.player.damage + Math.floor(Math.random() * 11) - 5;
        enemy.currentHp -= playerDamage;
        message = `You attack for ${playerDamage} damage!`;
    }
    // Special abilities
    else if (action === 'bash') {
        playerDamage = gameState.player.damage + 5 + Math.floor(Math.random() * 7) - 3;
        enemy.currentHp -= playerDamage;
        message = `You bash the enemy for ${playerDamage} damage!`;
    }
    else if (action === 'fireball') {
        playerDamage = gameState.player.damage + 15 + Math.floor(Math.random() * 7) - 3;
        enemy.currentHp -= playerDamage;
        message = `You cast Fireball for ${playerDamage} damage!`;
    }
    else if (action === 'magic-arrow') {
        playerDamage = gameState.player.damage + 10 + Math.floor(Math.random() * 7) - 3;
        enemy.currentHp -= playerDamage;
        message = `You shoot a Magic Arrow for ${playerDamage} damage!`;
    }
    // Add more abilities as needed...
    else if (action === 'potion') {
        usePotion();
        enemyTurn();
        return;
    }
    else if (action === 'run') {
        if (Math.random() < 0.7) { // 70% chance to escape
            gameState.inCombat = false;
            document.getElementById('combat-display').style.display = 'none';
            document.getElementById('room-content').style.display = 'block';
            addToCombatLog('You successfully run away!');
            return;
        } else {
            message = 'You failed to run away!';
        }
    }
    else if (action === 'defend') {
        message = 'You brace for defense!';
        // Enemy does reduced damage
        enemyDamage = Math.max(1, Math.floor(enemy.damage / 2) + Math.floor(Math.random() * 7) - 3);
    }
    else {
        // Default for other abilities
        playerDamage = gameState.player.damage + 10 + Math.floor(Math.random() * 7) - 3;
        enemy.currentHp -= playerDamage;
        message = `You use ${action} for ${playerDamage} damage!`;
    }
    
    if (message) {
        addToCombatLog(message);
    }
    
    // Check if enemy is defeated
    if (enemy.currentHp <= 0) {
        enemy.defeated = true;
        enemy.currentHp = 0;
        addToCombatLog(`You defeated the ${enemy.type}!`);
        
        // End combat after a delay
        setTimeout(() => {
            gameState.inCombat = false;
            document.getElementById('combat-display').style.display = 'none';
            document.getElementById('room-content').style.display = 'block';
            updateDisplay();
        }, 2000);
    } else if (action !== 'defend') {
        // Enemy's turn (except when defending, which we handle separately)
        enemyTurn();
    } else if (action === 'defend') {
        // Special case for defend - enemy attacks with reduced damage
        gameState.player.currentHp -= enemyDamage;
        addToCombatLog(`${enemy.type} attacks you for ${enemyDamage} damage! (You defended)`);
    }
    
    updateHealthBars();
}

function enemyTurn() {
    const enemy = gameState.currentRoom.enemy;
    if (!enemy || enemy.currentHp <= 0) return;
    
    const enemyDamage = enemy.damage + Math.floor(Math.random() * 7) - 3;
    gameState.player.currentHp -= enemyDamage;
    
    addToCombatLog(`${enemy.type} attacks you for ${enemyDamage} damage!`);
    
    // Check if player is defeated
    if (gameState.player.currentHp <= 0) {
        gameState.player.currentHp = 0;
        addToCombatLog('You have been defeated! Game Over.');
        gameState.gameActive = false;
    }
    
    updateHealthBars();
}

function updateHealthBars() {
    const playerHealth = document.getElementById('player-health');
    const enemyHealth = document.getElementById('enemy-health');
    const playerHpText = document.getElementById('player-hp-text');
    const enemyHpText = document.getElementById('enemy-hp-text');
    
    // Update player
    const playerPercent = (gameState.player.currentHp / gameState.player.maxHp) * 100;
    playerHealth.style.width = `${playerPercent}%`;
    playerHpText.textContent = `${gameState.player.currentHp}/${gameState.player.maxHp}`;
    
    // Update enemy
    const enemy = gameState.currentRoom.enemy;
    if (enemy) {
        const enemyPercent = (enemy.currentHp / enemy.hp) * 100;
        enemyHealth.style.width = `${enemyPercent}%`;
        enemyHpText.textContent = `${enemy.currentHp}/${enemy.hp}`;
    }
    
    // Update player info display
    document.getElementById('player-hp-display').textContent = 
        `${gameState.player.currentHp}/${gameState.player.maxHp}`;
}

function addToCombatLog(message) {
    const log = document.getElementById('combat-log');
    const entry = document.createElement('div');
    entry.textContent = `> ${message}`;
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
}

function showFullMap() {
    const modal = document.getElementById('full-map-modal');
    const fullMap = document.getElementById('full-map');
    const size = gameState.floorSize;
    
    fullMap.innerHTML = '';
    fullMap.style.gridTemplateColumns = `repeat(${size}, 1fr)`;
    
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const room = gameState.floor[y][x];
            const cell = document.createElement('div');
            cell.className = 'map-cell';
            
            const roomNum = y * size + x + 1;
            cell.textContent = roomNum;
            
            if (x === gameState.player.x && y === gameState.player.y) {
                cell.classList.add('player');
                cell.textContent = 'P';
            } else if (room.visited) {
                cell.classList.add('visited');
                
                if (room.enemy && !room.enemy.defeated) {
                    cell.classList.add('enemy');
                    cell.textContent = 'E';
                } else if (room.hasDoor) {
                    cell.classList.add('door');
                    cell.textContent = 'D';
                } else if (room.hasKey) {
                    cell.classList.add('key');
                    cell.textContent = 'K';
                } else if (room.hasPotion) {
                    cell.classList.add('potion');
                    cell.textContent = 'H';
                }
            }
            
            fullMap.appendChild(cell);
        }
    }
    
    modal.style.display = 'flex';
}

function showPlayerStats() {
    const player = gameState.player;
    const stats = `
        <strong>Character Statistics:</strong><br>
        Name: ${player.name}<br>
        Class: ${player.class}<br>
        Level: ${gameState.currentFloor}<br>
        HP: ${player.currentHp}/${player.maxHp}<br>
        Strength: ${player.strength}<br>
        Dexterity: ${player.dexterity}<br>
        Intelligence: ${player.intelligence}<br>
        Damage: ${player.damage}<br>
        Defense: ${player.defense}<br>
        Turns Taken: ${gameState.turns}<br>
        Keys Found: ${gameState.player.keys}<br>
        Potions Used: ${2 - gameState.player.potions}
    `;
    
    showMessage(stats, 'info');
}

function resetGame() {
    if (confirm('Are you sure you want to start a new game? All progress will be lost.')) {
        location.reload();
    }
}

function showMessage(message, type = 'info') {
    const messageArea = document.getElementById('message-area');
    const messageDiv = document.createElement('div');
    
    messageDiv.innerHTML = message;
    messageDiv.className = `message-${type}`;
    
    messageArea.innerHTML = '';
    messageArea.appendChild(messageDiv);
    
    // Auto-remove after 5 seconds for non-critical messages
    if (type !== 'error') {
        setTimeout(() => {
            if (messageArea.contains(messageDiv)) {
                messageArea.removeChild(messageDiv);
            }
        }, 5000);
    }
}