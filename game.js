const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
const progressEl = document.getElementById("progress");
const jumpButton = document.getElementById("jumpButton");
const restartButton = document.getElementById("restartButton");

const W = canvas.width;
const H = canvas.height;
const groundY = 424;
const levelLength = 4200;

const player = {
  x: 150,
  y: groundY - 54,
  size: 54,
  vy: 0,
  grounded: true,
  color: "#ff6b6b"
};

const spikes = [
  { x: 620, w: 46, h: 52 },
  { x: 960, w: 46, h: 52 },
  { x: 1170, w: 46, h: 52 },
  { x: 1540, w: 54, h: 62 },
  { x: 1840, w: 46, h: 52 },
  { x: 2135, w: 46, h: 52 },
  { x: 2360, w: 62, h: 68 },
  { x: 2710, w: 46, h: 52 },
  { x: 3040, w: 46, h: 52 },
  { x: 3220, w: 46, h: 52 },
  { x: 3560, w: 58, h: 64 }
];

const gems = [
  { x: 450, y: 314, found: false },
  { x: 820, y: 278, found: false },
  { x: 1420, y: 318, found: false },
  { x: 2010, y: 290, found: false },
  { x: 2890, y: 300, found: false },
  { x: 3400, y: 278, found: false }
];

let worldX = 0;
let speed = 4.1;
let state = "ready";
let gemCount = 0;
let lastTime = 0;

function reset() {
  worldX = 0;
  speed = 4.1;
  state = "ready";
  player.y = groundY - player.size;
  player.vy = 0;
  player.grounded = true;
  gemCount = 0;
  gems.forEach((gem) => {
    gem.found = false;
  });
  updateText("Ready");
}

function jump() {
  if (state === "won" || state === "lost") {
    reset();
    state = "playing";
    updateText("Go!");
    return;
  }

  if (state === "ready") {
    state = "playing";
    updateText("Go!");
  }

  if (player.grounded) {
    player.vy = -15.8;
    player.grounded = false;
  }
}

function updateText(label) {
  statusEl.textContent = label;
  progressEl.textContent = `${Math.min(100, Math.floor((worldX / levelLength) * 100))}%`;
}

function update() {
  if (state !== "playing") return;

  worldX += speed;
  speed = Math.min(5.8, speed + 0.0009);

  player.vy += 0.72;
  player.y += player.vy;

  if (player.y + player.size >= groundY) {
    player.y = groundY - player.size;
    player.vy = 0;
    player.grounded = true;
  }

  collectGems();

  if (hitsSpike()) {
    state = "lost";
    updateText("Ouch!");
    return;
  }

  if (worldX >= levelLength) {
    state = "won";
    updateText(`Won ${gemCount}/6`);
    return;
  }

  updateText(`Gems ${gemCount}/6`);
}

function collectGems() {
  gems.forEach((gem) => {
    if (gem.found) return;
    const screenX = gem.x - worldX + player.x;
    const playerCenterX = player.x + player.size / 2;
    const playerCenterY = player.y + player.size / 2;
    const dx = screenX - playerCenterX;
    const dy = gem.y - playerCenterY;

    if (Math.hypot(dx, dy) < 46) {
      gem.found = true;
      gemCount += 1;
    }
  });
}

function hitsSpike() {
  return spikes.some((spike) => {
    const sx = spike.x - worldX + player.x;
    const hitbox = {
      left: sx + 8,
      right: sx + spike.w - 8,
      top: groundY - spike.h + 12,
      bottom: groundY
    };

    return (
      player.x + 10 < hitbox.right &&
      player.x + player.size - 10 > hitbox.left &&
      player.y + player.size - 6 > hitbox.top &&
      player.y + 8 < hitbox.bottom
    );
  });
}

function draw() {
  drawSky();
  drawGround();
  drawGems();
  drawSpikes();
  drawFlag();
  drawPlayer();
  drawOverlay();
}

function drawSky() {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#70d6ff");
  sky.addColorStop(0.72, "#e7fff8");
  sky.addColorStop(1, "#fff6bf");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(760, 95, 48, 0, Math.PI * 2);
  ctx.fill();

  drawCloud(150 - (worldX * 0.18) % 1100, 95, 1);
  drawCloud(520 - (worldX * 0.12) % 1160, 142, 0.75);
  drawCloud(900 - (worldX * 0.2) % 1160, 72, 0.85);
}

function drawCloud(x, y, scale) {
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(x, y, 28 * scale, 0, Math.PI * 2);
  ctx.arc(x + 34 * scale, y - 16 * scale, 36 * scale, 0, Math.PI * 2);
  ctx.arc(x + 76 * scale, y, 30 * scale, 0, Math.PI * 2);
  ctx.fillRect(x - 8 * scale, y, 104 * scale, 26 * scale);
  ctx.fill();
}

function drawGround() {
  ctx.fillStyle = "#60d394";
  ctx.fillRect(0, groundY, W, H - groundY);

  ctx.fillStyle = "#2a9d8f";
  for (let i = -80; i < W + 80; i += 80) {
    const x = i - (worldX % 80);
    ctx.fillRect(x, groundY, 42, 12);
  }

  ctx.fillStyle = "#11835f";
  ctx.fillRect(0, groundY, W, 8);
}

function drawSpikes() {
  spikes.forEach((spike) => {
    const x = spike.x - worldX + player.x;
    if (x < -90 || x > W + 90) return;

    ctx.fillStyle = "#393e75";
    ctx.beginPath();
    ctx.moveTo(x, groundY);
    ctx.lineTo(x + spike.w / 2, groundY - spike.h);
    ctx.lineTo(x + spike.w, groundY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#1b2142";
    ctx.lineWidth = 4;
    ctx.stroke();
  });
}

function drawGems() {
  gems.forEach((gem) => {
    if (gem.found) return;
    const x = gem.x - worldX + player.x;
    if (x < -60 || x > W + 60) return;

    ctx.fillStyle = "#06d6a0";
    ctx.strokeStyle = "#1b2142";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, gem.y - 24);
    ctx.lineTo(x + 24, gem.y);
    ctx.lineTo(x, gem.y + 24);
    ctx.lineTo(x - 24, gem.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });
}

function drawFlag() {
  const x = levelLength - worldX + player.x;
  if (x < -80 || x > W + 120) return;

  ctx.strokeStyle = "#1b2142";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.lineTo(x, groundY - 150);
  ctx.stroke();

  ctx.fillStyle = "#ffd166";
  ctx.strokeStyle = "#1b2142";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 3, groundY - 148);
  ctx.lineTo(x + 92, groundY - 122);
  ctx.lineTo(x + 3, groundY - 96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawPlayer() {
  ctx.fillStyle = player.color;
  ctx.strokeStyle = "#1b2142";
  ctx.lineWidth = 5;
  ctx.fillRect(player.x, player.y, player.size, player.size);
  ctx.strokeRect(player.x, player.y, player.size, player.size);

  ctx.fillStyle = "#1b2142";
  ctx.fillRect(player.x + 15, player.y + 18, 8, 8);
  ctx.fillRect(player.x + 34, player.y + 18, 8, 8);
  ctx.fillRect(player.x + 17, player.y + 36, 23, 5);
}

function drawOverlay() {
  if (state === "playing") return;

  ctx.fillStyle = "rgba(255, 250, 240, 0.82)";
  ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#1b2142";

  if (state === "ready") {
    ctx.font = "900 54px Arial";
    ctx.fillText("Press Space or Click", W / 2, 232);
    ctx.font = "800 25px Arial";
    ctx.fillText("Clear the spikes, collect gems, and reach the flag.", W / 2, 280);
  }

  if (state === "lost") {
    ctx.font = "900 62px Arial";
    ctx.fillText("Try Again", W / 2, 232);
    ctx.font = "800 25px Arial";
    ctx.fillText("Click, press Space, or use Restart.", W / 2, 280);
  }

  if (state === "won") {
    ctx.font = "900 62px Arial";
    ctx.fillText("Level Complete!", W / 2, 232);
    ctx.font = "800 25px Arial";
    ctx.fillText(`You collected ${gemCount} of 6 gems.`, W / 2, 280);
  }
}

function loop(time) {
  if (time - lastTime > 12) {
    update();
    draw();
    lastTime = time;
  }
  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (event) => {
  if (event.code === "Space") {
    event.preventDefault();
    jump();
  }
});

canvas.addEventListener("pointerdown", jump);
jumpButton.addEventListener("click", jump);
restartButton.addEventListener("click", reset);

reset();
requestAnimationFrame(loop);
