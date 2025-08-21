// Game constants
const GRID_SIZE = 20;
const GAME_SPEED = 150;
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;

// Game state
let gameState = {
    snake: [{x: 10, y: 10}],
    food: {x: 15, y: 15},
    direction: {x: 1, y: 0}, // Start moving right
    lastDirection: {x: 1, y: 0}, // Track last direction to prevent 180° turns
    score: 0,
    highScore: parseInt(localStorage.getItem('snakeHighScore') || '0'),
    gameOver: false,
    isPaused: false,
    isRunning: false
};

// DOM elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');

// Initialize game
function init() {
    // Update high score display
    highScoreElement.textContent = gameState.highScore;

    // Event listeners
    document.addEventListener('keydown', handleKeyPress);

    // Start game loop
    requestAnimationFrame(gameLoop);
}

// Handle keyboard input
function handleKeyPress(e) {
    if (!gameState.isRunning) return;

    const key = e.key.toLowerCase();
    
    if (key === ' ') {
        e.preventDefault();
        gameState.isPaused = !gameState.isPaused;
        return;
    }

    if (gameState.isPaused) return;

    let newDirection = {...gameState.direction};
    
    switch(key) {
        case 'arrowup':
        case 'w':
            if (gameState.lastDirection.y !== 1) newDirection = {x: 0, y: -1};
            break;
        case 'arrowdown':
        case 's':
            if (gameState.lastDirection.y !== -1) newDirection = {x: 0, y: 1};
            break;
        case 'arrowleft':
        case 'a':
            if (gameState.lastDirection.x !== 1) newDirection = {x: -1, y: 0};
            break;
        case 'arrowright':
        case 'd':
            if (gameState.lastDirection.x !== -1) newDirection = {x: 1, y: 0};
            break;
    }
    
    // Only update direction if it's different
    if (newDirection.x !== gameState.direction.x || newDirection.y !== gameState.direction.y) {
        gameState.direction = newDirection;
    }
}

// Game loop
let lastFrameTime = 0;
function gameLoop(currentTime) {
    requestAnimationFrame(gameLoop);
    draw(); // Always draw, even when paused

    // Control game speed
    if (!gameState.isRunning || gameState.isPaused) return;
    if (currentTime - lastFrameTime < GAME_SPEED) return;
    
    lastFrameTime = currentTime;
    update();
}

// Update game state
function update() {
    if (gameState.gameOver) return;
    
    // Store the current direction as last direction
    gameState.lastDirection = {...gameState.direction};
    
    const head = {...gameState.snake[0]};
    head.x += gameState.direction.x;
    head.y += gameState.direction.y;

    // Check wall collision
    if (head.x < 0 || head.x >= CANVAS_WIDTH / GRID_SIZE || 
        head.y < 0 || head.y >= CANVAS_HEIGHT / GRID_SIZE) {
        gameOver();
        return;
    }

    // Check self collision (skip head)
    if (gameState.snake.slice(1).some(segment => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        return;
    }

    // Add new head
    gameState.snake.unshift(head);

    // Check food collision
    if (head.x === gameState.food.x && head.y === gameState.food.y) {
        // Increase score
        gameState.score += 10;
        scoreElement.textContent = gameState.score;

        // Generate new food
        generateFood();
    } else {
        // Remove tail if no food eaten
        gameState.snake.pop();
    }
}

// Draw game state
function draw() {
    // Clear canvas
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    for (let x = 0; x < CANVAS_WIDTH; x += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, CANVAS_HEIGHT);
        ctx.stroke();
    }
    for (let y = 0; y < CANVAS_HEIGHT; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(CANVAS_WIDTH, y);
        ctx.stroke();
    }

    // Draw snake
    gameState.snake.forEach((segment, index) => {
        const hue = (index * 10 + Date.now() * 0.1) % 360;
        ctx.fillStyle = index === 0 ? '#ff6b6b' : `hsl(${hue}, 70%, 50%)`;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = index === 0 ? 10 : 0;
        ctx.fillRect(
            segment.x * GRID_SIZE + 2,
            segment.y * GRID_SIZE + 2,
            GRID_SIZE - 4,
            GRID_SIZE - 4
        );
    });

    // Draw food
    ctx.fillStyle = '#ffd93d';
    ctx.shadowColor = '#ffd93d';
    ctx.shadowBlur = 15;
    const foodSize = GRID_SIZE - 4;
    ctx.fillRect(
        gameState.food.x * GRID_SIZE + 2,
        gameState.food.y * GRID_SIZE + 2,
        foodSize,
        foodSize
    );
    ctx.shadowBlur = 0;
}

// Generate new food position
function generateFood() {
    const gridWidth = CANVAS_WIDTH / GRID_SIZE;
    const gridHeight = CANVAS_HEIGHT / GRID_SIZE;
    
    do {
        gameState.food = {
            x: Math.floor(Math.random() * gridWidth),
            y: Math.floor(Math.random() * gridHeight)
        };
    } while (gameState.snake.some(segment => 
        segment.x === gameState.food.x && segment.y === gameState.food.y));
}

// Game over
function gameOver() {
    gameState.gameOver = true;
    gameState.isRunning = false;

    if (gameState.score > gameState.highScore) {
        gameState.highScore = gameState.score;
        localStorage.setItem('snakeHighScore', gameState.highScore.toString());
        highScoreElement.textContent = gameState.highScore;
    }

    // Return to start screen after a short delay
    setTimeout(() => {
        showScreen('startScreen');
    }, 1000);
}

// Show screen helper
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Start game
function startGame() {
    // Switch to game screen
    showScreen('gameScreen');

    // Reset game state
    gameState = {
        snake: [{x: 10, y: 10}],
        food: {x: 15, y: 15},
        direction: {x: 1, y: 0}, // Start moving right
        lastDirection: {x: 1, y: 0},
        score: 0,
        highScore: gameState.highScore,
        gameOver: false,
        isPaused: false,
        isRunning: true
    };

    // Reset score display
    scoreElement.textContent = '0';
    
    // Generate initial food
    generateFood();

    // Focus canvas for immediate keyboard input
    canvas.focus();
}

// Initialize the game when the page loads
window.addEventListener('load', init);
