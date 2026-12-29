(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const scoreEl = document.getElementById("score");
  const levelEl = document.getElementById("level");
  const timerEl = document.getElementById("timer");
  const energyEl = document.getElementById("energy");
  const energyHudItem = document.getElementById("energyHudItem");
  const rescuedEl = document.getElementById("rescued");
  const livesEl = document.getElementById("lives");
  const finalScoreEl = document.getElementById("finalScore");
  const finalRescuedEl = document.getElementById("finalRescued");
  const gameOverTitleEl = document.getElementById("gameOverTitle");
  const gameOverMessageEl = document.getElementById("gameOverMessage");
  const startOverlay = document.getElementById("startOverlay");
  const gameOverOverlay = document.getElementById("gameOverOverlay");
  const levelCompleteOverlay = document.getElementById("levelCompleteOverlay");
  const completeTitleEl = document.getElementById("completeTitle");
  const completeMessageEl = document.getElementById("completeMessage");
  const startBtn = document.getElementById("startBtn");
  const restartBtn = document.getElementById("restartBtn");
  const nextLevelBtn = document.getElementById("nextLevelBtn");
  const replayLevelBtn = document.getElementById("replayLevelBtn");
  const hudRestartBtn = document.getElementById("hudRestartBtn");

  const WIDTH = canvas.width;   // 960
  const HEIGHT = canvas.height; // 540

  // Single-screen scene zones
  const PLAYABLE = {
    x: 16,
    y: 16,
    w: WIDTH - 32,
    h: HEIGHT - 32,
  };

  // Dry ecosystem on the right bank
  const DRY_ZONE = {
    x: 700,
    y: PLAYABLE.y,
    w: PLAYABLE.x + PLAYABLE.w - 700,
    h: PLAYABLE.h,
  };

  // Lush land on the left bank
  const LAND_ZONE = {
    x: PLAYABLE.x,
    y: PLAYABLE.y,
    w: 224,
    h: PLAYABLE.h,
  };

  // River route down the center between land and dry ecosystem
  const RIVER_LEFT = 240;
  const RIVER_RIGHT = 700;
  const RIVER_WIDTH = RIVER_RIGHT - RIVER_LEFT;

  // Playable Levels Data
  const LEVELS = [
    {
      levelName: "LEVEL 1 • STARTER",
      resourceLimit: null, // unlimited on starter stage
      riverSource: { x: 340, y: 86, radius: 26, label: "START" },
      riverPath: [
        { x: 340, y: 86 },
        { x: 430, y: 195 },
        { x: 540, y: 295 },
        { x: 650, y: 345 },
        { x: 810, y: 345 },
      ],
      destination: { x: 820, y: 345, w: 176, h: 150, radius: 56, label: "NEEDS WATER" },
      pathObstacles: [
        { id: "boulder-1", type: "boulder", x: 430, y: 195, radius: 28, label: "BLOCK 1", blocked: true },
        { id: "log-1", type: "log", x: 595, y: 320, w: 78, h: 22, angle: 0.35, label: "BLOCK 2", blocked: true },
      ],
      switches: [],
    },
    {
      levelName: "LEVEL 2 • FLOODGATES",
      resourceLimit: 3, // strict energy limit: 1 energy per obstacle
      riverSource: { x: 310, y: 82, radius: 26, label: "START" },
      riverPath: [
        { x: 310, y: 82 },
        { x: 520, y: 120 },
        { x: 615, y: 230 },
        { x: 410, y: 315 },
        { x: 540, y: 420 },
        { x: 810, y: 380 },
      ],
      destination: { x: 820, y: 375, w: 176, h: 150, radius: 56, label: "NEEDS WATER" },
      pathObstacles: [
        { id: "l2-boulder-1", type: "boulder", x: 415, y: 101, radius: 25, label: "BLOCK 1", cost: 1, blocked: true },
        { id: "l2-log-1", type: "log", x: 512, y: 272, w: 76, h: 22, angle: -0.38, label: "DAM", cost: 1, blocked: true },
        { id: "l2-boulder-2", type: "boulder", x: 675, y: 400, radius: 25, label: "BLOCK 2", cost: 1, blocked: true },
      ],
      switches: [
        { id: "sw-1", x: 568, y: 175, gateX: 568, gateY: 175, label: "GATE 1", active: false, flash: 0 },
        { id: "sw-2", x: 475, y: 368, gateX: 475, gateY: 368, label: "GATE 2", active: false, flash: 0 },
      ],
    },
    {
      levelName: "LEVEL 3 • CANYON BEND",
      resourceLimit: 3,
      riverSource: { x: 295, y: 120, radius: 26, label: "START" },
      riverPath: [
        { x: 295, y: 120 },
        { x: 430, y: 120 },
        { x: 430, y: 390 },
        { x: 600, y: 390 },
        { x: 600, y: 165 },
        { x: 810, y: 215 },
      ],
      destination: { x: 820, y: 215, w: 176, h: 150, radius: 56, label: "NEEDS WATER" },
      pathObstacles: [
        { id: "l3-boulder-1", type: "boulder", x: 430, y: 215, radius: 24, label: "BLOCK 1", cost: 1, blocked: true },
        { id: "l3-log-1", type: "log", x: 515, y: 390, w: 74, h: 22, angle: 0.45, label: "DAM", cost: 1, blocked: true },
        { id: "l3-boulder-2", type: "boulder", x: 600, y: 245, radius: 24, label: "BLOCK 2", cost: 1, blocked: true },
      ],
      switches: [
        { id: "l3-sw-1", x: 430, y: 315, gateX: 430, gateY: 315, label: "GATE 1", active: false, flash: 0 },
        { id: "l3-sw-2", x: 600, y: 320, gateX: 600, gateY: 320, label: "GATE 2", active: false, flash: 0 },
      ],
    },
    {
      levelName: "LEVEL 4 • TWIN GATES",
      resourceLimit: 4,
      riverSource: { x: 310, y: 420, radius: 26, label: "START" },
      riverPath: [
        { x: 310, y: 420 },
        { x: 395, y: 260 },
        { x: 525, y: 130 },
        { x: 645, y: 260 },
        { x: 590, y: 410 },
        { x: 810, y: 380 },
      ],
      destination: { x: 820, y: 375, w: 176, h: 150, radius: 56, label: "NEEDS WATER" },
      pathObstacles: [
        { id: "l4-boulder-1", type: "boulder", x: 352, y: 340, radius: 24, label: "BLOCK 1", cost: 1, blocked: true },
        { id: "l4-log-1", type: "log", x: 460, y: 195, w: 72, h: 22, angle: -0.5, label: "DAM 1", cost: 1, blocked: true },
        { id: "l4-boulder-2", type: "boulder", x: 618, y: 335, radius: 24, label: "BLOCK 2", cost: 1, blocked: true },
        { id: "l4-log-2", type: "log", x: 700, y: 395, w: 72, h: 22, angle: 0.4, label: "DAM 2", cost: 1, blocked: true },
      ],
      switches: [
        { id: "l4-sw-1", x: 525, y: 130, gateX: 525, gateY: 130, label: "GATE 1", active: false, flash: 0 },
        { id: "l4-sw-2", x: 645, y: 260, gateX: 645, gateY: 260, label: "GATE 2", active: false, flash: 0 },
      ],
    },
    {
      levelName: "LEVEL 5 • GRAND RESCUE",
      resourceLimit: 4,
      riverSource: { x: 300, y: 85, radius: 26, label: "START" },
      riverPath: [
        { x: 300, y: 85 },
        { x: 540, y: 95 },
        { x: 650, y: 205 },
        { x: 420, y: 245 },
        { x: 340, y: 395 },
        { x: 590, y: 425 },
        { x: 810, y: 335 },
      ],
      destination: { x: 820, y: 330, w: 176, h: 150, radius: 56, label: "NEEDS WATER" },
      pathObstacles: [
        { id: "l5-boulder-1", type: "boulder", x: 420, y: 90, radius: 24, label: "BLOCK 1", cost: 1, blocked: true },
        { id: "l5-log-1", type: "log", x: 535, y: 225, w: 76, h: 22, angle: 0.25, label: "DAM 1", cost: 1, blocked: true },
        { id: "l5-boulder-2", type: "boulder", x: 380, y: 320, radius: 24, label: "BLOCK 2", cost: 1, blocked: true },
        { id: "l5-log-2", type: "log", x: 700, y: 380, w: 74, h: 22, angle: -0.42, label: "DAM 2", cost: 1, blocked: true },
      ],
      switches: [
        { id: "l5-sw-1", x: 650, y: 205, gateX: 650, gateY: 205, label: "GATE 1", active: false, flash: 0 },
        { id: "l5-sw-2", x: 465, y: 410, gateX: 465, gateY: 410, label: "GATE 2", active: false, flash: 0 },
        { id: "l5-sw-3", x: 590, y: 425, gateX: 590, gateY: 425, label: "GATE 3", active: false, flash: 0 },
      ],
    },
  ];

  let currentLevelIndex = 0;
  let WORLD_DATA = LEVELS[currentLevelIndex];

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
  let selectedObstacleId = null;
  let hoveredObstacleId = null;
  let waterProgress = 0; // animated progress in riverPath segment units (0 .. riverPath.length - 1)
  let levelCompleted = false;
  let remainingResource = null;
  let elapsedTime = 0;
  let warningText = "";
  let warningTimer = 0;
  let routeState = {
    isOpen: false,
    blockedBy: [],
    reachedIndex: 0,
    openSegments: 0,
    totalSegments: WORLD_DATA.riverPath.length - 1,
  };

  function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - x1, py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
  }

  function obstacleBlocksSegment(obs, p1, p2) {
    if (!obs.blocked) return false;
    const clearance = obs.type === "boulder" ? obs.radius + 6 : Math.max(obs.w, obs.h) * 0.42;
    return pointToSegmentDistance(obs.x, obs.y, p1.x, p1.y, p2.x, p2.y) <= clearance;
  }

  function evaluateRiverRoute() {
    const path = WORLD_DATA.riverPath;
    const blockedBy = [];
    let firstBlockedSegment = -1;

    for (let i = 0; i < path.length - 1; i++) {
      const p1 = path[i];
      const p2 = path[i + 1];
      let segmentBlocked = false;

      for (const obs of WORLD_DATA.pathObstacles) {
        if (obstacleBlocksSegment(obs, p1, p2)) {
          segmentBlocked = true;
          if (!blockedBy.includes(obs.id)) {
            blockedBy.push(obs.id);
          }
        }
      }

      for (const sw of WORLD_DATA.switches || []) {
        if (!sw.active && pointToSegmentDistance(sw.gateX, sw.gateY, p1.x, p1.y, p2.x, p2.y) <= 22) {
          segmentBlocked = true;
          if (!blockedBy.includes(sw.id)) {
            blockedBy.push(sw.id);
          }
        }
      }

      if (segmentBlocked && firstBlockedSegment === -1) {
        firstBlockedSegment = i;
      }
    }

    const totalSegments = path.length - 1;
    const isOpen = blockedBy.length === 0;
    const reachedIndex = isOpen ? path.length - 1 : firstBlockedSegment;

    routeState = {
      isOpen,
      blockedBy,
      reachedIndex,
      openSegments: isOpen ? totalSegments : firstBlockedSegment,
      totalSegments,
    };

    return routeState;
  }

  const boat = {
    x: (RIVER_LEFT + RIVER_RIGHT) / 2,
    y: HEIGHT - 105,
    width: 40,
    height: 64,
    speed: 290,
  };

  let hazards = [];
  let survivors = [];
  let ripples = [];
  let trees = [];
  let dryProps = [];

  function initEnvironment() {
    ripples = [];
    for (let i = 0; i < 28; i++) {
      ripples.push({
        x: RIVER_LEFT + 18 + Math.random() * (RIVER_WIDTH - 36),
        y: Math.random() * HEIGHT,
        len: 22 + Math.random() * 26,
        alpha: 0.14 + Math.random() * 0.18,
      });
    }

    // Lush land trees (left zone)
    trees = [];
    for (let y = 36; y <= HEIGHT; y += 74) {
      trees.push({
        x: LAND_ZONE.x + 36 + Math.random() * (LAND_ZONE.w - 86),
        y,
        r: 18 + Math.random() * 10,
      });
    }

    // Dry ecosystem props (right zone: shrubs, rocks, cacti/tufts)
    dryProps = [];
    for (let y = 40; y <= HEIGHT; y += 72) {
      const kind = Math.random() < 0.45 ? "rock" : Math.random() < 0.75 ? "shrub" : "tuft";
      dryProps.push({
        kind,
        x: DRY_ZONE.x + 34 + Math.random() * (DRY_ZONE.w - 68),
        y,
        r: 10 + Math.random() * 10,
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
    // Clear selection and restore river path obstacles on reset
    selectedObstacleId = null;
    hoveredObstacleId = null;
    for (const obs of WORLD_DATA.pathObstacles) {
      obs.blocked = true;
    }
    for (const sw of WORLD_DATA.switches || []) {
      sw.active = false;
      sw.flash = 0;
    }
    evaluateRiverRoute();
    waterProgress = 0;
    levelCompleted = false;
    remainingResource = WORLD_DATA.resourceLimit;
    elapsedTime = 0;
    warningText = "";
    warningTimer = 0;
    boat.x = (RIVER_LEFT + RIVER_RIGHT) / 2;
    boat.y = HEIGHT - 105;
    updateHud();
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function updateHud() {
    if (levelEl) levelEl.textContent = currentLevelIndex + 1;
    if (timerEl) timerEl.textContent = formatTime(elapsedTime);
    if (scoreEl) scoreEl.textContent = Math.floor(score);
    if (rescuedEl) rescuedEl.textContent = rescued;
    if (livesEl) livesEl.textContent = lives;
    if (energyHudItem && energyEl) {
      if (remainingResource === null) {
        energyHudItem.style.display = "none";
      } else {
        energyHudItem.style.display = "flex";
        energyEl.textContent = remainingResource;
      }
    }
  }

  function spawnHazard() {
    const type = Math.random() < 0.55 ? "rock" : "log";
    if (type === "rock") {
      const r = 18 + Math.random() * 14;
      hazards.push({
        type,
        x: RIVER_LEFT + r + 14 + Math.random() * (RIVER_WIDTH - (r + 14) * 2),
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
        x: RIVER_LEFT + w / 2 + 12 + Math.random() * (RIVER_WIDTH - w - 24),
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
      x: RIVER_LEFT + r + 18 + Math.random() * (RIVER_WIDTH - (r + 18) * 2),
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

    for (const rp of ripples) {
      rp.y += riverSpeed * 0.9 * dt;
      if (rp.y > HEIGHT + 40) {
        rp.y = -40;
        rp.x = RIVER_LEFT + 18 + Math.random() * (RIVER_WIDTH - 36);
      }
    }

    for (const tree of trees) {
      tree.y += riverSpeed * dt;
      if (tree.y > HEIGHT + 40) {
        tree.y = -40;
      }
    }

    for (const prop of dryProps) {
      prop.y += riverSpeed * dt;
      if (prop.y > HEIGHT + 40) {
        prop.y = -40;
      }
    }

    if (gameState !== "playing") return;

    elapsedTime += dt;

    // Smoothly advance animated water along the open river route
    const targetEnd = WORLD_DATA.riverPath.length - 1;
    const maxWaterReach = routeState.isOpen ? targetEnd : routeState.reachedIndex;
    if (waterProgress < maxWaterReach) {
      waterProgress = Math.min(maxWaterReach, waterProgress + dt * 0.9);
    } else if (waterProgress > maxWaterReach) {
      waterProgress = maxWaterReach;
    }

    // Complete level only when the route is open AND water reaches the dry ecosystem
    if (!levelCompleted && routeState.isOpen && waterProgress >= targetEnd) {
      score += 250;
      completeLevel();
      return;
    }

    for (const sw of WORLD_DATA.switches || []) {
      if (sw.flash > 0) {
        sw.flash = Math.max(0, sw.flash - dt * 2.2);
      }
    }

    if (warningTimer > 0) {
      warningTimer = Math.max(0, warningTimer - dt);
      if (warningTimer === 0) warningText = "";
    }

    updateHud();
  }

  function drawZoneLabel(text, x, y, bgColor) {
    ctx.save();
    ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
    const padX = 10;
    const textW = ctx.measureText(text).width;
    const boxW = textW + padX * 2;
    const boxH = 24;

    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x - boxW / 2, y - boxH / 2, boxW, boxH, 6);
    ctx.fill();

    ctx.fillStyle = "#f8fafc";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function drawSceneLayout() {
    // Outer frame background
    ctx.fillStyle = "#0e2938";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Clip everything inside the playable frame
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(PLAYABLE.x, PLAYABLE.y, PLAYABLE.w, PLAYABLE.h, 10);
    ctx.clip();

    // 1. Land area (left)
    const landGrad = ctx.createLinearGradient(LAND_ZONE.x, 0, RIVER_LEFT, 0);
    landGrad.addColorStop(0, "#245940");
    landGrad.addColorStop(1, "#2f7453");
    ctx.fillStyle = landGrad;
    ctx.fillRect(LAND_ZONE.x, 0, LAND_ZONE.w, HEIGHT);

    // Subtle moving grass marks on land
    ctx.fillStyle = "rgba(22, 58, 41, 0.55)";
    for (let y = -60 + scrollOffset; y < HEIGHT + 60; y += 60) {
      ctx.fillRect(LAND_ZONE.x + 18, y, 24, 5);
      ctx.fillRect(LAND_ZONE.x + 120, y + 28, 18, 5);
    }

    // 2. Dry ecosystem area (right)
    const dryGrad = ctx.createLinearGradient(RIVER_RIGHT, 0, WIDTH, 0);
    dryGrad.addColorStop(0, "#d4b47a");
    dryGrad.addColorStop(1, "#b89055");
    ctx.fillStyle = dryGrad;
    ctx.fillRect(DRY_ZONE.x, 0, DRY_ZONE.w, HEIGHT);

    // Subtle dune/crack lines in dry ecosystem
    ctx.strokeStyle = "rgba(130, 92, 42, 0.28)";
    ctx.lineWidth = 2;
    for (let y = -60 + scrollOffset; y < HEIGHT + 60; y += 60) {
      ctx.beginPath();
      ctx.moveTo(DRY_ZONE.x + 20, y + 10);
      ctx.quadraticCurveTo(DRY_ZONE.x + 110, y - 4, DRY_ZONE.x + 210, y + 16);
      ctx.stroke();
    }

    // 3. River route (center playable water channel)
    const waterGrad = ctx.createLinearGradient(RIVER_LEFT, 0, RIVER_RIGHT, 0);
    waterGrad.addColorStop(0, "#125c82");
    waterGrad.addColorStop(0.5, "#1f8ac0");
    waterGrad.addColorStop(1, "#125c82");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(RIVER_LEFT, 0, RIVER_WIDTH, HEIGHT);

    // Center route guide (subtle dashed line for navigation clarity)
    ctx.save();
    ctx.setLineDash([14, 18]);
    ctx.lineDashOffset = -scrollOffset;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo((RIVER_LEFT + RIVER_RIGHT) / 2, 0);
    ctx.lineTo((RIVER_LEFT + RIVER_RIGHT) / 2, HEIGHT);
    ctx.stroke();
    ctx.restore();

    // Water ripples
    ctx.lineWidth = 2;
    for (const rp of ripples) {
      ctx.strokeStyle = `rgba(220, 245, 255, ${rp.alpha})`;
      ctx.beginPath();
      ctx.moveTo(rp.x, rp.y);
      ctx.lineTo(rp.x, rp.y + rp.len);
      ctx.stroke();
    }

    // Riverbank shorelines
    ctx.fillStyle = "#c9b37e";
    ctx.fillRect(RIVER_LEFT - 10, 0, 10, HEIGHT);
    ctx.fillStyle = "#e2cda0";
    ctx.fillRect(RIVER_RIGHT, 0, 10, HEIGHT);

    // Land trees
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

    // Dry ecosystem props
    for (const prop of dryProps) {
      if (prop.kind === "rock") {
        ctx.fillStyle = "rgba(70, 48, 24, 0.22)";
        ctx.beginPath();
        ctx.ellipse(prop.x + 3, prop.y + 4, prop.r, prop.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#8d7b68";
        ctx.beginPath();
        ctx.ellipse(prop.x, prop.y, prop.r, prop.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (prop.kind === "shrub") {
        ctx.fillStyle = "#7f8c3d";
        ctx.beginPath();
        ctx.arc(prop.x, prop.y, prop.r * 0.85, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#9aa84f";
        ctx.beginPath();
        ctx.arc(prop.x - 3, prop.y - 3, prop.r * 0.45, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.strokeStyle = "#8c6d3f";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(prop.x - 6, prop.y + 5);
        ctx.lineTo(prop.x - 2, prop.y - 6);
        ctx.moveTo(prop.x, prop.y + 6);
        ctx.lineTo(prop.x + 2, prop.y - 8);
        ctx.moveTo(prop.x + 5, prop.y + 5);
        ctx.lineTo(prop.x + 9, prop.y - 4);
        ctx.stroke();
      }
    }

    // Subtle zone identification labels
    drawZoneLabel("LAND", LAND_ZONE.x + LAND_ZONE.w / 2, PLAYABLE.y + 24, "rgba(20, 56, 40, 0.78)");
    drawZoneLabel("RIVER ROUTE • PLAYABLE SPACE", (RIVER_LEFT + RIVER_RIGHT) / 2, PLAYABLE.y + 24, "rgba(12, 56, 84, 0.78)");
    drawZoneLabel("DRY ECOSYSTEM", DRY_ZONE.x + DRY_ZONE.w / 2, PLAYABLE.y + 24, "rgba(116, 82, 34, 0.82)");

    ctx.restore();

    // Playable space outer border
    ctx.strokeStyle = "#4fa3c7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(PLAYABLE.x, PLAYABLE.y, PLAYABLE.w, PLAYABLE.h, 10);
    ctx.stroke();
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
      ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y + bob, s.r + 6 + Math.sin(s.bobPhase) * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#ff6b35";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(s.x, s.y + bob, s.r - 3, 0, Math.PI * 2);
      ctx.stroke();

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

    // Rescue cross
    ctx.fillStyle = "#e63946";
    ctx.fillRect(-3, -6, 6, 18);
    ctx.fillRect(-9, 0, 18, 6);

    ctx.restore();
  }

  function drawRiverGoalAndPath() {
    const { riverSource, riverPath, destination } = WORLD_DATA;
    const pulse = (Math.sin(performance.now() * 0.004) + 1) * 0.5;

    // 1. River path from source toward the dry ecosystem destination
    const stopIdx = Math.max(0, Math.min(routeState.reachedIndex, riverPath.length - 1));

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Outer shoreline border of the entire path
    ctx.strokeStyle = "rgba(226, 205, 160, 0.85)";
    ctx.lineWidth = 42;
    ctx.beginPath();
    ctx.moveTo(riverPath[0].x, riverPath[0].y);
    for (let i = 1; i < riverPath.length; i++) {
      ctx.lineTo(riverPath[i].x, riverPath[i].y);
    }
    ctx.stroke();

    // Blocked (dry) remaining portion of the path
    if (!routeState.isOpen && stopIdx < riverPath.length - 1) {
      ctx.strokeStyle = "rgba(180, 130, 70, 0.65)";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(riverPath[stopIdx].x, riverPath[stopIdx].y);
      for (let i = stopIdx + 1; i < riverPath.length; i++) {
        ctx.lineTo(riverPath[i].x, riverPath[i].y);
      }
      ctx.stroke();

      ctx.setLineDash([8, 12]);
      ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(riverPath[stopIdx].x, riverPath[stopIdx].y);
      for (let i = stopIdx + 1; i < riverPath.length; i++) {
        ctx.lineTo(riverPath[i].x, riverPath[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Open (flowing water) portion of the path
    const flowEnd = routeState.isOpen ? riverPath.length - 1 : stopIdx;
    if (flowEnd > 0) {
      ctx.strokeStyle = routeState.isOpen
        ? "rgba(14, 165, 233, 0.88)"
        : "rgba(56, 189, 248, 0.62)";
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(riverPath[0].x, riverPath[0].y);
      for (let i = 1; i <= flowEnd; i++) {
        ctx.lineTo(riverPath[i].x, riverPath[i].y);
      }
      ctx.stroke();

      // Animated flow dashes along the open portion
      ctx.setLineDash([12, 18]);
      ctx.lineDashOffset = -scrollOffset * (routeState.isOpen ? 1.2 : 0.8);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.92)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(riverPath[0].x, riverPath[0].y);
      for (let i = 1; i <= flowEnd; i++) {
        ctx.lineTo(riverPath[i].x, riverPath[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // 2. River starting point (source spring)
    ctx.save();
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.4 + pulse * 0.45})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(riverSource.x, riverSource.y, riverSource.radius + 6 + pulse * 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.arc(riverSource.x, riverSource.y, riverSource.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7dd3fc";
    ctx.beginPath();
    ctx.arc(riverSource.x, riverSource.y, riverSource.radius * 0.58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e0f2fe";
    ctx.beginPath();
    ctx.arc(riverSource.x - 4, riverSource.y - 4, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawZoneLabel(riverSource.label, riverSource.x, riverSource.y + riverSource.radius + 18, "rgba(12, 74, 110, 0.9)");

    // 3. Dry ecosystem destination (area that needs water)
    ctx.save();
    // Basin base shifts from parched brown to hydrated blue-green when connected
    ctx.fillStyle = routeState.isOpen
      ? "rgba(14, 165, 233, 0.48)"
      : "rgba(161, 98, 7, 0.45)";
    ctx.beginPath();
    ctx.roundRect(
      destination.x - destination.w / 2,
      destination.y - destination.h / 2,
      destination.w,
      destination.h,
      20
    );
    ctx.fill();

    // Solid glowing border when connected, pulsing dashed border when blocked
    ctx.strokeStyle = routeState.isOpen
      ? `rgba(125, 211, 252, ${0.75 + pulse * 0.25})`
      : `rgba(253, 224, 71, ${0.55 + pulse * 0.45})`;
    ctx.lineWidth = routeState.isOpen ? 4 : 3;
    ctx.setLineDash(routeState.isOpen ? [] : [8, 6]);
    ctx.beginPath();
    ctx.roundRect(
      destination.x - destination.w / 2 + 4,
      destination.y - destination.h / 2 + 4,
      destination.w - 8,
      destination.h - 8,
      16
    );
    ctx.stroke();
    ctx.setLineDash([]);

    // Simple dry ground cracks (only while blocked)
    if (!routeState.isOpen) {
      ctx.strokeStyle = "rgba(113, 63, 18, 0.55)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(destination.x - 52, destination.y - 26);
      ctx.lineTo(destination.x - 24, destination.y - 8);
      ctx.lineTo(destination.x - 38, destination.y + 22);
      ctx.moveTo(destination.x + 30, destination.y - 34);
      ctx.lineTo(destination.x + 18, destination.y + 6);
      ctx.lineTo(destination.x + 48, destination.y + 28);
      ctx.stroke();
    }

    // Water droplet icon showing what this area needs
    const dy = destination.y - 6 - pulse * 3;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(destination.x, dy - 22);
    ctx.quadraticCurveTo(destination.x + 18, dy + 2, destination.x, dy + 20);
    ctx.quadraticCurveTo(destination.x - 18, dy + 2, destination.x, dy - 22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    drawZoneLabel(
      routeState.isOpen ? "WATER FLOWING" : destination.label,
      destination.x,
      destination.y + destination.h / 2 - 20,
      routeState.isOpen ? "rgba(2, 132, 199, 0.94)" : "rgba(146, 64, 14, 0.92)"
    );

    // Clear route status indicator at bottom-center of the river
    const clearedCount = WORLD_DATA.pathObstacles.filter((o) => !o.blocked).length;
    const totalCount = WORLD_DATA.pathObstacles.length;
    const statusText = routeState.isOpen
      ? "ROUTE CONNECTED"
      : `ROUTE BLOCKED • ${clearedCount}/${totalCount} CLEARED`;
    const statusBg = routeState.isOpen
      ? "rgba(5, 150, 105, 0.92)"
      : "rgba(180, 83, 9, 0.92)";
    drawZoneLabel(statusText, (RIVER_LEFT + RIVER_RIGHT) / 2, PLAYABLE.y + PLAYABLE.h - 24, statusBg);

    // Guided starter stage header & dynamic instruction
    drawZoneLabel(WORLD_DATA.levelName, LAND_ZONE.x + LAND_ZONE.w / 2, PLAYABLE.y + PLAYABLE.h - 24, "rgba(15, 23, 42, 0.85)");

    let guideText = "Water reached the dry ecosystem!";
    if (!routeState.isOpen) {
      const closedSwitches = (WORLD_DATA.switches || []).filter((s) => !s.active).length;
      if (selectedObstacleId) {
        guideText = remainingResource !== null
          ? "Tap again (or Space) to clear • Cost: 1 Energy"
          : "Tap again (or Space) to remove obstacle";
      } else if (WORLD_DATA.levelName.includes("LEVEL 1")) {
        guideText = clearedCount === 0
          ? "Tap BLOCK 1 to select it"
          : "Tap BLOCK 2 to clear the final blockage";
      } else if (closedSwitches > 0 && clearedCount === totalCount) {
        guideText = "Toggle remaining floodgates ON (Free)";
      } else {
        guideText = `Clear blocks (1 Energy each) & open gates (Free) • ${closedSwitches} gate(s) closed`;
      }
    }
    drawZoneLabel(guideText, (RIVER_LEFT + RIVER_RIGHT) / 2, PLAYABLE.y + 54, "rgba(15, 23, 42, 0.8)");

    if (warningTimer > 0 && warningText) {
      drawZoneLabel(warningText, (RIVER_LEFT + RIVER_RIGHT) / 2, PLAYABLE.y + 84, "rgba(185, 28, 28, 0.94)");
    }
  }

  function findSwitchAtPoint(px, py) {
    for (const sw of WORLD_DATA.switches || []) {
      if (Math.hypot(px - sw.x, py - sw.y) <= 26) {
        return sw;
      }
    }
    return null;
  }

  function drawSwitches() {
    for (const sw of WORLD_DATA.switches || []) {
      // Visual connection line between switch and its controlled gate
      if (sw.x !== sw.gateX || sw.y !== sw.gateY) {
        ctx.save();
        ctx.strokeStyle = sw.active ? "rgba(52, 211, 153, 0.75)" : "rgba(248, 113, 113, 0.65)";
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.moveTo(sw.x, sw.y);
        ctx.lineTo(sw.gateX, sw.gateY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }

      ctx.save();
      ctx.translate(sw.x, sw.y);

      // Activation pulse ring feedback when toggled
      if (sw.flash > 0) {
        const radius = 18 + (1 - sw.flash) * 26;
        ctx.strokeStyle = sw.active
          ? `rgba(110, 231, 183, ${sw.flash})`
          : `rgba(252, 165, 165, ${sw.flash})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Gate base circle
      ctx.fillStyle = sw.active ? "#059669" : "#b91c1c";
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = sw.active ? "#a7f3d0" : "#fecaca";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.stroke();

      // Simple gate bar icon (vertical = ON/OPEN, horizontal = OFF/CLOSED)
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (sw.active) {
        ctx.moveTo(0, -8);
        ctx.lineTo(0, 8);
      } else {
        ctx.moveTo(-9, 0);
        ctx.lineTo(9, 0);
      }
      ctx.stroke();

      ctx.restore();
      drawZoneLabel(
        sw.active ? `${sw.label}: ON` : `${sw.label}: OFF`,
        sw.x,
        sw.y + 30,
        sw.active ? "rgba(5, 150, 105, 0.9)" : "rgba(153, 27, 27, 0.92)"
      );
    }
  }

  function getPointOnRiverPath(progress) {
    const path = WORLD_DATA.riverPath;
    const maxIdx = path.length - 1;
    const clamped = Math.max(0, Math.min(maxIdx, progress));
    const segIdx = Math.min(maxIdx - 1, Math.floor(clamped));
    const t = clamped - segIdx;
    const p1 = path[segIdx];
    const p2 = path[segIdx + 1];
    return {
      x: p1.x + (p2.x - p1.x) * t,
      y: p1.y + (p2.y - p1.y) * t,
    };
  }

  function drawWaterFlowAnimation() {
    if (waterProgress <= 0) return;

    const now = performance.now() * 0.001;
    ctx.save();

    // Flowing water droplets spaced evenly along the reached route
    const dropletSpacing = 0.28;
    const travelOffset = (now * 0.45) % dropletSpacing;
    for (let p = travelOffset; p <= waterProgress; p += dropletSpacing) {
      const pt = getPointOnRiverPath(p);
      ctx.fillStyle = "rgba(224, 242, 254, 0.85)";
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Leading water front / wave head
    const head = getPointOnRiverPath(waterProgress);
    const pulse = (Math.sin(now * 6) + 1) * 0.5;
    const isBlockedAtFront = !routeState.isOpen && Math.abs(waterProgress - routeState.reachedIndex) < 0.05;

    ctx.fillStyle = isBlockedAtFront
      ? "rgba(251, 191, 36, 0.28)"
      : "rgba(56, 189, 248, 0.35)";
    ctx.beginPath();
    ctx.arc(head.x, head.y, 16 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(head.x, head.y, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(head.x, head.y, 10, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  function getCanvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function findObstacleAtPoint(px, py) {
    for (let i = WORLD_DATA.pathObstacles.length - 1; i >= 0; i--) {
      const obs = WORLD_DATA.pathObstacles[i];
      if (!obs.blocked) continue;

      if (obs.type === "boulder") {
        const hitR = obs.radius + 10;
        if (Math.hypot(px - obs.x, py - obs.y) <= hitR) {
          return obs;
        }
      } else {
        // Transform point into the log's rotated local coordinates
        const dx = px - obs.x;
        const dy = py - obs.y;
        const cos = Math.cos(-(obs.angle || 0));
        const sin = Math.sin(-(obs.angle || 0));
        const localX = dx * cos - dy * sin;
        const localY = dx * sin + dy * cos;
        if (
          Math.abs(localX) <= obs.w / 2 + 10 &&
          Math.abs(localY) <= obs.h / 2 + 12
        ) {
          return obs;
        }
      }
    }
    return null;
  }

  function drawPathObstacles() {
    const pulse = (Math.sin(performance.now() * 0.008) + 1) * 0.5;

    for (const obs of WORLD_DATA.pathObstacles) {
      if (!obs.blocked) continue;

      const isSelected = obs.id === selectedObstacleId;
      const isHovered = obs.id === hoveredObstacleId;

      ctx.save();
      ctx.translate(obs.x, obs.y);

      if (obs.type === "boulder") {
        // Water foam piling up behind the boulder
        ctx.strokeStyle = "rgba(224, 242, 254, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, -4, obs.radius + 7, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        // Ground shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.beginPath();
        ctx.ellipse(3, 5, obs.radius, obs.radius * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();

        // Main boulder body
        ctx.fillStyle = "#5c6770";
        ctx.beginPath();
        ctx.ellipse(0, 0, obs.radius, obs.radius * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();

        // Rock highlight
        ctx.fillStyle = "#8d99a3";
        ctx.beginPath();
        ctx.ellipse(-obs.radius * 0.25, -obs.radius * 0.2, obs.radius * 0.45, obs.radius * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warning / hover / selected rim
        ctx.strokeStyle = isSelected ? "#38bdf8" : isHovered ? "#fde047" : "#f59e0b";
        ctx.lineWidth = isSelected ? 3.5 : 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, obs.radius, obs.radius * 0.82, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Target ring for selected obstacle
        if (isSelected) {
          ctx.strokeStyle = `rgba(125, 211, 252, ${0.65 + pulse * 0.35})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.arc(0, 0, obs.radius + 9 + pulse * 4, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        ctx.rotate(obs.angle || 0);

        // Foam piling up against the fallen log
        ctx.strokeStyle = "rgba(224, 242, 254, 0.7)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-obs.w / 2 + 4, -obs.h / 2 - 5);
        ctx.lineTo(obs.w / 2 - 4, -obs.h / 2 - 5);
        ctx.stroke();

        // Log shadow
        ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
        ctx.beginPath();
        ctx.roundRect(-obs.w / 2 + 3, -obs.h / 2 + 4, obs.w, obs.h, 8);
        ctx.fill();

        // Log body
        ctx.fillStyle = "#7c4a21";
        ctx.beginPath();
        ctx.roundRect(-obs.w / 2, -obs.h / 2, obs.w, obs.h, 8);
        ctx.fill();

        // Bark lines
        ctx.strokeStyle = "#4d2c12";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-obs.w * 0.32, -3);
        ctx.lineTo(obs.w * 0.28, -3);
        ctx.moveTo(-obs.w * 0.2, 4);
        ctx.lineTo(obs.w * 0.34, 4);
        ctx.stroke();

        // Warning / hover / selected outline
        ctx.strokeStyle = isSelected ? "#38bdf8" : isHovered ? "#fde047" : "#f59e0b";
        ctx.lineWidth = isSelected ? 3.5 : 2;
        ctx.beginPath();
        ctx.roundRect(-obs.w / 2, -obs.h / 2, obs.w, obs.h, 8);
        ctx.stroke();

        // Target outline for selected log
        if (isSelected) {
          const pad = 6 + pulse * 3;
          ctx.strokeStyle = `rgba(125, 211, 252, ${0.65 + pulse * 0.35})`;
          ctx.lineWidth = 3;
          ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.roundRect(-obs.w / 2 - pad, -obs.h / 2 - pad, obs.w + pad * 2, obs.h + pad * 2, 11);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      ctx.restore();

      // Clear status badge
      const labelY = obs.type === "boulder" ? obs.y + obs.radius + 16 : obs.y + 28;
      const costText = remainingResource !== null ? ` (${obs.cost || 1}E)` : "";
      const badgeText = isSelected ? `TAP TO CLEAR${costText}` : `${obs.label}${costText}`;
      const badgeColor = isSelected ? "rgba(2, 132, 199, 0.94)" : "rgba(180, 83, 9, 0.9)";
      drawZoneLabel(badgeText, obs.x, labelY, badgeColor);
    }
  }

  function render() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawSceneLayout();
    drawRiverGoalAndPath();
    drawWaterFlowAnimation();
    drawSwitches();
    drawPathObstacles();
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
    levelCompleteOverlay.classList.add("hidden");
  }

  function completeLevel() {
    levelCompleted = true;
    gameState = "complete";
    selectedObstacleId = null;
    hoveredObstacleId = null;
    canvas.classList.remove("pointer-active");
    const hasNext = currentLevelIndex < LEVELS.length - 1;
    completeTitleEl.textContent = hasNext ? `Level ${currentLevelIndex + 1} Complete!` : "All Levels Complete!";
    completeMessageEl.textContent = hasNext
      ? "Water successfully reached the dry ecosystem through an open river route."
      : "You restored every river route and opened all floodgates!";
    nextLevelBtn.style.display = hasNext ? "inline-block" : "none";
    levelCompleteOverlay.classList.remove("hidden");
  }

  function loadNextLevel() {
    if (currentLevelIndex < LEVELS.length - 1) {
      currentLevelIndex += 1;
      WORLD_DATA = LEVELS[currentLevelIndex];
      startGame();
    }
  }

  function endGame(reason) {
    gameState = "gameover";
    selectedObstacleId = null;
    hoveredObstacleId = null;
    canvas.classList.remove("pointer-active");
    if (gameOverTitleEl) {
      gameOverTitleEl.textContent = reason ? "Level Failed" : "Mission Over";
    }
    if (gameOverMessageEl) {
      gameOverMessageEl.textContent =
        reason || `Score: ${Math.floor(score)} | Rescued: ${rescued}`;
    } else {
      if (finalScoreEl) finalScoreEl.textContent = Math.floor(score);
      if (finalRescuedEl) finalRescuedEl.textContent = rescued;
    }
    updateHud();
    gameOverOverlay.classList.remove("hidden");
  }

  function checkOutOfResources() {
    if (remainingResource === null || routeState.isOpen) return false;
    const blockedObstacles = WORLD_DATA.pathObstacles.filter((o) => o.blocked);
    if (blockedObstacles.length === 0) return false;
    const minCost = Math.min(...blockedObstacles.map((o) => o.cost || 1));
    if (remainingResource < minCost) {
      endGame("Out of Energy! You cannot clear the remaining obstacles to complete the river route.");
      return true;
    }
    return false;
  }

  function removeSelectedObstacle() {
    if (!selectedObstacleId) return;
    const obs = WORLD_DATA.pathObstacles.find((o) => o.id === selectedObstacleId && o.blocked);
    if (!obs) return;

    const cost = obs.cost || 1;
    if (remainingResource !== null && remainingResource < cost) {
      warningText = `NOT ENOUGH ENERGY (NEED ${cost})`;
      warningTimer = 2.0;
      render();
      return;
    }

    if (remainingResource !== null) {
      remainingResource -= cost;
      updateHud();
    }

    obs.blocked = false;
    score += 100;
    selectedObstacleId = null;
    hoveredObstacleId = null;
    canvas.classList.remove("pointer-active");
    evaluateRiverRoute();
    updateHud();
    render();
    checkOutOfResources();
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      e.preventDefault();
    }
    if (gameState === "playing" && (e.code === "Space" || e.code === "Enter") && selectedObstacleId) {
      e.preventDefault();
      removeSelectedObstacle();
      return;
    }
    keys.add(e.code);
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.code);
  });

  canvas.addEventListener("pointermove", (e) => {
    if (gameState !== "playing") {
      hoveredObstacleId = null;
      canvas.classList.remove("pointer-active");
      return;
    }
    const point = getCanvasPoint(e.clientX, e.clientY);
    const sw = findSwitchAtPoint(point.x, point.y);
    if (sw) {
      hoveredObstacleId = null;
      canvas.classList.add("pointer-active");
      return;
    }
    const hit = findObstacleAtPoint(point.x, point.y);
    hoveredObstacleId = hit ? hit.id : null;
    canvas.classList.toggle("pointer-active", Boolean(hit));
  });

  canvas.addEventListener("pointerleave", () => {
    hoveredObstacleId = null;
    canvas.classList.remove("pointer-active");
  });

  canvas.addEventListener("pointerdown", (e) => {
    if (gameState !== "playing") return;

    // Smoothly advance animated water along the open river route
    const targetEnd = WORLD_DATA.riverPath.length - 1;
    const maxWaterReach = routeState.isOpen ? targetEnd : routeState.reachedIndex;
    if (waterProgress < maxWaterReach) {
      waterProgress = Math.min(maxWaterReach, waterProgress + dt * 0.9);
    } else if (waterProgress > maxWaterReach) {
      waterProgress = maxWaterReach;
    }

    // Complete Level 1 only when the route is open AND water reaches the dry ecosystem
    if (!levelCompleted && routeState.isOpen && waterProgress >= targetEnd) {
      completeLevel();
      return;
    }
    const point = getCanvasPoint(e.clientX, e.clientY);
    const sw = findSwitchAtPoint(point.x, point.y);
    if (sw) {
      sw.active = !sw.active;
      sw.flash = 1;
      if (sw.active) score += 50;
      selectedObstacleId = null;
      evaluateRiverRoute();
      updateHud();
      render();
      return;
    }
    const hit = findObstacleAtPoint(point.x, point.y);
    if (!hit) {
      selectedObstacleId = null;
      return;
    }
    if (hit.id === selectedObstacleId) {
      removeSelectedObstacle();
    } else {
      selectedObstacleId = hit.id;
    }
  });

  startBtn.addEventListener("click", startGame);
  restartBtn.addEventListener("click", startGame);
  nextLevelBtn.addEventListener("click", loadNextLevel);
  replayLevelBtn.addEventListener("click", startGame);
  if (hudRestartBtn) hudRestartBtn.addEventListener("click", startGame);

  initEnvironment();
  evaluateRiverRoute();
  updateHud();
  render();
  requestAnimationFrame(loop);
})();
