(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const rescuedEl = document.getElementById("rescued");
  const livesEl = document.getElementById("lives");
  const finalScoreEl = document.getElementById("finalScore");
  const finalRescuedEl = document.getElementById("finalRescued");
  const startOverlay = document.getElementById("startOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");

  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const BANK_WIDTH = 92;
  const RIVER_LEFT = BANK_WIDTH;
  const RIVER_RIGHT = WIDTH - BANK_WIDTH;

  const keys = new Set();

  let gameState = "start"; // "start" | "playing" | "gameover"
  let score = 0;
  let rescued = 0;
  let lives = 3;
  let scrollOffset = 0;
  let riverSpeed = 160;
  let lastTime = 0;
  let hazardTimer = 0;
  let survivorTimer = 0;
  let hitCooldown = 0;

  const boat = {
    x: WIDTH / 2,
    y: HEIGHT - 100,
    width: 40,
    height: 64,
    speed: 290,
  };

  let hazards = [];
  let survivors = [];
  let ripples = [];
  let trees = [];

  function initEnvironment() {
    ripples = [];
    for (let i = 0; i < 24; i++) {
      ripples.push({
        x: RIVER_LEFT + 18 + Math.random() * (RIVER_RIGHT - RIVER_LEFT - 36),
        y: Math.random() * HEIGHT,
        len: 22 + Math.random() * 26,
        alpha: 0.14 + Math.random() * 0.18,
      });
    }

    trees = [];
    for (let y = 0; y <= HEIGHT + 80; y += 78) {
      trees.push({
        side: "left",
        x: 24 + Math.random() * 40,
        y,
        r: 18 + Math.random() * 10,
      });
      trees.push({
        side: "right",
        x: WIDTH - 24 - Math.random() * 40,
        y: y + 36,
        r: 18 + Math.random() * 10,
      });
    }
  }

  function resetGame() {
    score = 0;
    rescued = 0;
    lives = 3;
    riverSpeed = 160;
    hazardTimer = 0.6;
    survivorTimer = 1.2;
    hitCooldown = 0;
    hazards = [];
    survivors = [];
    boat.x = WIDTH / 2;
    boat.y = HEIGHT - 100;
    updateHud();
  }

  function updateHud() {
    scoreEl.textContent = Math.floor(score);
    rescuedEl.textContent = rescued;
    livesEl.textContent = lives;
  }

  function spawnHazard() {
    const type = Math.random() < 0.55 ? "rock" : "log";
    if (type === "rock") {
      const r = 18 + Math.random() * 14;
      hazards.push({
        type,
        x: RIVER_LEFT + r + 14 + Math.random() * (RIVER_RIGHT - RIVER_LEFT - (r + 14) * 2),
        y: -r - 10,
        w: r * 2,
        h: r * 1.6,
        r,
      });
    } else {
      const w = 68 + Math.random() * 32;
      const h = 22;
      hazards.push({
        type,
        x: RIVER_LEFT + w / 2 + 12 + Math.random() * (RIVER_RIGHT - RIVER_LEFT - w - 24),
        y: -h - 10,
        w,
        h,
        r: h / 2,
      });
    }
  }

  function spawnSurvivor() {
    const r = 16;
    survivors.push({
      x: RIVER_LEFT + r + 18 + Math.random() * (RIVER_RIGHT - RIVER_LEFT - (r + 18) * 2),
      y: -r - 12,
      r,
      bobPhase: Math.random() * Math.PI * 2,
    });
  }

  function rectsOverlap(a, b) {
    return (
      a.x - a.w / 2 < b.x + b.w / 2 &&
      a.x + a.w / 2 > b.x - b.w / 2 &&
      a.y - a.h / 2 < b.y + b.h / 2 &&
      a.y + a.h / 2 > b.y - b.h / 2
    );
  }

  function update(dt) {
    scrollOffset = (scrollOffset + riverSpeed * dt) % 60;

    // Animate water ripples even on start screen for a lively scene
    for (const rp of ripples) {
      rp.y += riverSpeed * 0.9 * dt;
      if (rp.y > HEIGHT + 40) {
        rp.y = -40;
        rp.x = RIVER_LEFT + 18 + Math.random() * (RIVER_RIGHT - RIVER_LEFT - 36);
      }
    }

    for (const tree of trees) {
      tree.y += riverSpeed * dt;
      if (tree.y > HEIGHT + 40) {
        tree.y = -40;
      }
    }

    if (gameState !== "playing") return;

    // Gradually increase difficulty
    riverSpeed = Math.min(340, 160 + rescued * 8 + score * 0.015);
    score += dt * 10;

    if (hitCooldown > 0) {
      hitCooldown = Math.max(0, hitCooldown - dt);
    }

    // Player movement
    let dx = 0;
    let dy = 0;
    if (keys.has("ArrowLeft") || keys.has("KeyA")) dx -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) dx += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) dy -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) dy += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    boat.x += dx * boat.speed * dt;
    boat.y += dy * boat.speed * dt;

    const minX = RIVER_LEFT + boat.width / 2 + 8;
    const maxX = RIVER_RIGHT - boat.width / 2 - 8;
    const minY = 50;
    const maxY = HEIGHT - boat.height / 2 - 12;

    boat.x = Math.max(minX, Math.min(maxX, boat.x));
    boat.y = Math.max(minY, Math.min(maxY, boat.y));

    // Spawning
    hazardTimer -= dt;
    if (hazardTimer <= 0) {
      spawnHazard();
      hazardTimer = Math.max(0.65, 1.55 - rescued * 0.04) + Math.random() * 0.45;
    }

    survivorTimer -= dt;
    if (survivorTimer <= 0) {
      spawnSurvivor();
      survivorTimer = 2.0 + Math.random() * 1.3;
    }

    const boatBox = {
      x: boat.x,
      y: boat.y,
      w: boat.width - 8,
      h: boat.height - 10,
    };

    // Update hazards
    for (let i = hazards.length - 1; i >= 0; i--) {
      const h = hazards[i];
      h.y += riverSpeed * dt;

      if (h.y > HEIGHT + 60) {
        hazards.splice(i, 1);
        continue;
      }

      if (hitCooldown <= 0 && rectsOverlap(boatBox, h)) {
        lives -= 1;
        hitCooldown = 1.4;
        hazards.splice(i, 1);
        if (lives <= 0) {
          endGame();
          return;
        }
      }
    }

    // Update survivors
    for (let i = survivors.length - 1; i >= 0; i--) {
      const s = survivors[i];
      s.y += riverSpeed * 0.72 * dt;
      s.bobPhase += dt * 4.5;

      if (s.y > HEIGHT + 50) {
        survivors.splice(i, 1);
        continue;
      }

      const distX = boat.x - s.x;
      const distY = boat.y - s.y;
      if (Math.hypot(distX, distY) < s.r + 28) {
        rescued += 1;
        score += 100;
        survivors.splice(i, 1);
      }
    }

    updateHud();
  }

  function drawBanksAndRiver() {
    // River water gradient
    const waterGrad = ctx.createLinearGradient(RIVER_LEFT, 0, RIVER_RIGHT, 0);
    waterGrad.addColorStop(0, "#125c82");
    waterGrad.addColorStop(0.5, "#1f8ac0");
    waterGrad.addColorStop(1, "#125c82");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(RIVER_LEFT, 0, RIVER_RIGHT - RIVER_LEFT, HEIGHT);

    // Current ripples
    ctx.lineWidth = 2;
    for (const rp of ripples) {
      ctx.strokeStyle = `rgba(220, 245, 255, ${rp.alpha})`;
      ctx.beginPath();
      ctx.moveTo(rp.x, rp.y);
      ctx.lineTo(rp.x, rp.y + rp.len);
      ctx.stroke();
    }

    // Left and right grassy riverbanks
    ctx.fillStyle = "#2d6a4f";
    ctx.fillRect(0, 0, BANK_WIDTH, HEIGHT);
    ctx.fillRect(RIVER_RIGHT, 0, BANK_WIDTH, HEIGHT);

    // Shoreline edge
    ctx.fillStyle = "#c9b37e";
    ctx.fillRect(RIVER_LEFT - 8, 0, 8, HEIGHT);
    ctx.fillRect(RIVER_RIGHT, 0, 8, HEIGHT);

    // Subtle moving bank markings
    ctx.fillStyle = "#23543e";
    for (let y = -60 + scrollOffset; y < HEIGHT + 60; y += 60) {
      ctx.fillRect(10, y, 18, 6);
      ctx.fillRect(WIDTH - 28, y + 20, 18, 6);
    }

    // Trees
    for (const tree of trees) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.beginPath();
      ctx.arc(tree.x + 3, tree.y + 4, tree.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#40916c";
      ctx.beginPath();
      ctx.arc(tree.x, tree.y, tree.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#52b788";
      ctx.beginPath();
      ctx.arc(tree.x - 4, tree.y - 4, tree.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHazards() {
    for (const h of hazards) {
      if (h.type === "rock") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.beginPath();
        ctx.ellipse(h.x + 3, h.y + 5, h.r, h.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#6c757d";
        ctx.beginPath();
        ctx.ellipse(h.x, h.y, h.r, h.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#9aa5ae";
        ctx.beginPath();
        ctx.ellipse(h.x - h.r * 0.25, h.y - h.r * 0.2, h.r * 0.45, h.r * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
        ctx.fillRect(h.x - h.w / 2 + 3, h.y - h.h / 2 + 4, h.w, h.h);

        ctx.fillStyle = "#7f4f24";
        ctx.beginPath();
        ctx.roundRect(h.x - h.w / 2, h.y - h.h / 2, h.w, h.h, 8);
        ctx.fill();

        ctx.strokeStyle = "#582f0e";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(h.x - h.w * 0.35, h.y - 3);
        ctx.lineTo(h.x + h.w * 0.25, h.y - 3);
        ctx.moveTo(h.x - h.w * 0.2, h.y + 4);
        ctx.lineTo(h.x + h.w * 0.38, h.y + 4);
        ctx.stroke();
      }
    }
  }

  function drawSurvivors() {
    for (const s of survivors) {
      const bob = Math.sin(s.bobPhase) * 2.5;
      // Water ring
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y + bob, s.r + 6 + Math.sin(s.bobPhase) * 2, 0, Math.PI * 2);
      ctx.stroke();

      // Life buoy
      ctx.strokeStyle = "#ff6b35";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(s.x, s.y + bob, s.r - 3, 0, Math.PI * 2);
      ctx.stroke();

      // Person head
      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.arc(s.x, s.y + bob, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBoat() {
    if (hitCooldown > 0 && Math.floor(hitCooldown * 10) % 2 === 0) {
      return;
    }

    ctx.save();
    ctx.translate(boat.x, boat.y);

    // Wake behind boat
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, boat.height / 2);
    ctx.lineTo(-22, boat.height / 2 + 28);
    ctx.moveTo(10, boat.height / 2);
    ctx.lineTo(22, boat.height / 2 + 28);
    ctx.stroke();

    // Boat hull
    ctx.fillStyle = "#e63946";
    ctx.beginPath();
    ctx.moveTo(0, -boat.height / 2);
    ctx.quadraticCurveTo(boat.width / 2, -boat.height / 4, boat.width / 2, boat.height / 2 - 6);
    ctx.lineTo(-boat.width / 2, boat.height / 2 - 6);
    ctx.quadraticCurveTo(-boat.width / 2, -boat.height / 4, 0, -boat.height / 2);
    ctx.closePath();
    ctx.fill();

    // Inner deck
    ctx.fillStyle = "#f1faee";
    ctx.beginPath();
    ctx.moveTo(0, -boat.height / 2 + 12);
    ctx.quadraticCurveTo(boat.width / 2 - 7, -boat.height / 6, boat.width / 2 - 7, boat.height / 2 - 12);
    ctx.lineTo(-boat.width / 2 + 7, boat.height / 2 - 12);
    ctx.quadraticCurveTo(-boat.width / 2 + 7, -boat.height / 6, 0, -boat.height / 2 + 12);
    ctx.closePath();
    ctx.fill();

    // Cabin / rescue cross
    ctx.fillStyle = "#e63946";
    ctx.fillRect(-3, -6, 6, 18);
    ctx.fillRect(-9, 0, 18, 6);

    ctx.restore();
  }

  function render() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBanksAndRiver();
    drawHazards();
    drawSurvivors();
    drawBoat();
  }

  function loop(timestamp) {
    if (!lastTime) lastTime = timestamp;
    const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
    lastTime = timestamp;

    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function startGame() {
    resetGame();
    gameState = "playing";
    startOverlay.classList.add("hidden");
    gameOverOverlay.classList.add("hidden");
  }

  function endGame() {
    gameState = "gameover";
    finalScoreEl.textContent = Math.floor(score);
    finalRescuedEl.textContent = rescued;
    updateHud();
    gameOverOverlay.classList.remove("hidden");
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);

  initEnvironment();
  render();
  requestAnimationFrame(loop);
})();
