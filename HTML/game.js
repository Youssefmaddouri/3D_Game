let score = 0, lives = 3, level = 1;
let playerX = 50, playerY = 150;
const speed = 15;
let isJumping = false;
let gameRunning = true;

const player = document.getElementById('player');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const levelEl = document.getElementById('level');
const overlay = document.getElementById('overlay');

function updatePlayer() {
    player.style.left = playerX + 'px';
    player.style.top  = playerY + 'px';
    checkCollisions();
    checkCoins();
}

function move(dx, dy) {
    if (!gameRunning) return;
    playerX = Math.max(0, Math.min(440, playerX + dx));
    playerY = Math.max(0, Math.min(340, playerY + dy));
    updatePlayer();
}

function jump() {
    if (!gameRunning || isJumping) return;
    isJumping = true;
    let up = 0;
    const interval = setInterval(() => {
        up++;
        playerY -= 6;
        updatePlayer();
        if (up >= 15) {
            clearInterval(interval);
            let down = 0;
            const fall = setInterval(() => {
                down++;
                playerY += 6;
                updatePlayer();
                if (down >= 15) { clearInterval(fall); isJumping = false; }
            }, 30);
        }
    }, 30);
}

function getRect(el) {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height };
}

function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
           a.y < b.y + b.h && a.y + a.h > b.y;
}

function checkCollisions() {
    const p = getRect(player);
    document.querySelectorAll('.obstacle').forEach(obs => {
        if (overlaps(p, getRect(obs))) {
            loseLife();
        }
    });
}

function checkCoins() {
    const p = getRect(player);
    document.querySelectorAll('.coin:not(.collected)').forEach(coin => {
        if (overlaps(p, getRect(coin))) {
            coin.classList.add('collected');
            coin.style.display = 'none';
            score += 10 * level;
            scoreEl.textContent = score;
            const all = document.querySelectorAll('.coin');
            const collected = document.querySelectorAll('.coin.collected');
            if (collected.length === all.length) nextLevel();
        }
    });
}

function loseLife() {
    lives--;
    livesEl.textContent = lives;
    playerX = 50; playerY = 150;
    updatePlayer();
    player.style.background = 'red';
    setTimeout(() => player.style.background = '', 500);
    if (lives <= 0) endGame(false);
}

function nextLevel() {
    level++;
    levelEl.textContent = level;
    showOverlay('🎉 رائع!', `انتقلت إلى المستوى ${level}! الأعداء أسرع الآن!`);
    setTimeout(() => {
        overlay.classList.add('hidden');
        resetCoins();
        moveObstacles();
    }, 2000);
}

function resetCoins() {
    document.querySelectorAll('.coin').forEach(c => {
        c.classList.remove('collected');
        c.style.display = '';
    });
}

function moveObstacles() {
    document.getElementById('obs1').style.left = (150 + level * 20) + 'px';
    document.getElementById('obs2').style.left = (300 + level * 10) + 'px';
}

function endGame(win) {
    gameRunning = false;
    if (win) {
        showOverlay('🏆 فزت!', `نقاطك: ${score}`);
    } else {
        showOverlay('💀 انتهت اللعبة', `وصلت إلى نقاط: ${score}`);
    }
}

function showOverlay(title, text) {
    document.getElementById('overlay-title').textContent = title;
    document.getElementById('overlay-text').textContent = text;
    overlay.classList.remove('hidden');
}

function restartGame() {
    score = 0; lives = 3; level = 1;
    playerX = 50; playerY = 150;
    scoreEl.textContent = 0;
    livesEl.textContent = 3;
    levelEl.textContent = 1;
    gameRunning = true;
    overlay.classList.add('hidden');
    resetCoins();
    document.getElementById('obs1').style.left = '200px';
    document.getElementById('obs2').style.left = '350px';
    updatePlayer();
}

// Keyboard
document.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp'    || e.key === 'w') move(0, -speed);
    if (e.key === 'ArrowDown'  || e.key === 's') move(0, speed);
    if (e.key === 'ArrowLeft'  || e.key === 'a') move(-speed, 0);
    if (e.key === 'ArrowRight' || e.key === 'd') move(speed, 0);
    if (e.key === ' ') jump();
});

// Buttons
document.getElementById('btn-up').onclick    = () => move(0, -speed);
document.getElementById('btn-down').onclick  = () => move(0, speed);
document.getElementById('btn-left').onclick  = () => move(-speed, 0);
document.getElementById('btn-right').onclick = () => move(speed, 0);
document.getElementById('btn-jump').onclick  = () => jump();

updatePlayer();