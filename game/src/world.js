// Comet Tail — world state: the comet, its tail, stars, rings, asteroids,
// void wisps, waves and scoring. No drawing here; render.js draws it.
import { CONFIG, multiplierFor } from './config.js';

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function createWorld() {
  return {
    state: 'title',
    score: 0,
    best: 0,
    lives: CONFIG.lives,
    wave: 1,
    starsEaten: 0,
    waveStars: 0,
    tailTarget: CONFIG.tailStart,
    tail: [],
    head: { x: CONFIG.width / 2, y: CONFIG.height / 2, vx: 0, vy: 0, angle: -Math.PI / 2 },
    stars: [],
    rings: [],
    asteroids: [],
    wisps: [],
    particles: [],
    floaters: [],
    dashCooldown: 0,
    dashTime: 0,
    dashAngle: 0,
    invuln: 0,
    tailInvuln: 0,
    shake: 0,
    time: 0,
    playTime: 0,
    ringTimer: 4,
    wispTimer: 8,
    flash: 0,
    message: '',
    messageTime: 0,
  };
}

export function spawnStar(world, anywhere) {
  const margin = 60;
  let x = rand(margin, CONFIG.width - margin);
  let y = rand(margin, CONFIG.height - margin);
  if (!anywhere) {
    // Keep fresh stars away from the head so eating one is a short flight.
    let tries = 0;
    while (dist2(x, y, world.head.x, world.head.y) < 120 * 120 && tries < 12) {
      x = rand(margin, CONFIG.width - margin);
      y = rand(margin, CONFIG.height - margin);
      tries++;
    }
  }
  return { x, y, r: rand(5, 8), phase: rand(0, Math.PI * 2), hue: rand(0, 1) };
}

export function spawnAsteroid(world, edge) {
  const speed = CONFIG.asteroidSpeedBase + CONFIG.asteroidSpeedPerWave * (world.wave - 1) + rand(0, 40);
  let x;
  let y;
  if (edge) {
    const side = Math.floor(rand(0, 4));
    if (side === 0) { x = -30; y = rand(0, CONFIG.height); }
    else if (side === 1) { x = CONFIG.width + 30; y = rand(0, CONFIG.height); }
    else if (side === 2) { x = rand(0, CONFIG.width); y = -30; }
    else { x = rand(0, CONFIG.width); y = CONFIG.height + 30; }
  } else {
    x = rand(40, CONFIG.width - 40);
    y = rand(40, CONFIG.height - 40);
    // Never spawn a rock on top of the comet: keep a fair gap.
    let tries = 0;
    while (dist2(x, y, world.head.x, world.head.y) < 240 * 240 && tries < 12) {
      x = rand(40, CONFIG.width - 40);
      y = rand(40, CONFIG.height - 40);
      tries++;
    }
  }
  const ang = Math.atan2(world.head.y - y, world.head.x - x) + rand(-0.7, 0.7);
  return {
    x, y,
    vx: Math.cos(ang) * speed,
    vy: Math.sin(ang) * speed,
    r: rand(14, 30),
    rot: rand(0, Math.PI * 2),
    vr: rand(-1.6, 1.6),
    seed: rand(0, 100),
  };
}

export function spawnRing(world) {
  const y = rand(140, CONFIG.height - 140);
  const fromLeft = Math.random() < 0.5;
  return {
    x: fromLeft ? -60 : CONFIG.width + 60,
    y,
    vx: (fromLeft ? 1 : -1) * rand(70, 110),
    r: 52,
    passed: false,
    hue: rand(0, 1),
  };
}

export function spawnWisp(world) {
  const y = rand(120, CONFIG.height - 120);
  const fromLeft = Math.random() < 0.5;
  return {
    x: fromLeft ? -90 : CONFIG.width + 90,
    y,
    vx: (fromLeft ? 1 : -1) * rand(45, 80),
    vy: rand(-18, 18),
    r: rand(46, 66),
    phase: rand(0, Math.PI * 2),
  };
}

export function resetWorld(world, keepBest) {
  const best = keepBest ? world.best : 0;
  const fresh = createWorld();
  fresh.best = best;
  Object.assign(world, fresh);
  for (let i = 0; i < CONFIG.starCount; i++) world.stars.push(spawnStar(world, true));
  for (let i = 0; i < CONFIG.asteroidBase; i++) world.asteroids.push(spawnAsteroid(world, false));
  world.tail = [];
  for (let i = 0; i < CONFIG.tailStart; i++) {
    world.tail.push({ x: world.head.x, y: world.head.y + i * CONFIG.tailSpacing });
  }
}

export function startPlaying(world) {
  resetWorld(world, true);
  world.state = 'playing';
  // Two seconds of grace at the start: no cheap opening death.
  world.invuln = 2;
  world.tailInvuln = 2;
}

export function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 1 });
}

export function burst(world, x, y, color, count, speed) {
  for (let i = 0; i < count; i++) {
    const a = rand(0, Math.PI * 2);
    const s = rand(speed * 0.3, speed);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * s,
      vy: Math.sin(a) * s,
      life: rand(0.4, 0.9),
      maxLife: 0.9,
      size: rand(2, 5),
      color,
    });
  }
}

function eatStar(world, i, audio) {
  const star = world.stars[i];
  const mult = multiplierFor(world.tail.length);
  const pts = CONFIG.starPoints * mult;
  world.score += pts;
  world.starsEaten++;
  world.waveStars++;
  world.tailTarget = Math.min(CONFIG.tailMax, world.tailTarget + CONFIG.tailPerStar);
  burst(world, star.x, star.y, '#ffe066', 10, 160);
  addFloater(world, star.x, star.y - 14, '+' + pts, '#ffe066');
  audio.star(mult);
  world.stars[i] = spawnStar(world, false);
  if (world.waveStars >= CONFIG.starsPerWave) {
    world.waveStars = 0;
    world.wave++;
    world.score += CONFIG.waveBonus;
    addFloater(world, world.head.x, world.head.y - 40, 'WAVE ' + world.wave + '  +' + CONFIG.waveBonus, '#7df9ff');
    world.message = 'WAVE ' + world.wave + ' — FASTER ROCKS';
    world.messageTime = 2.2;
    audio.wave();
    const extra = CONFIG.asteroidPerWave;
    for (let k = 0; k < extra; k++) world.asteroids.push(spawnAsteroid(world, true));
  }
}

function loseLife(world, audio, why) {
  world.lives--;
  world.invuln = CONFIG.headHitInvuln;
  world.tailInvuln = CONFIG.headHitInvuln;
  world.shake = 14;
  world.flash = 0.5;
  burst(world, world.head.x, world.head.y, '#ff5d73', 26, 320);
  audio.hit();
  world.message = why;
  world.messageTime = 1.6;
  // A head hit also costs tail: the comet sheds half its tail.
  const cut = Math.floor(world.tail.length / 2);
  world.tailTarget = Math.max(CONFIG.tailStart, world.tailTarget - cut);
  if (world.lives <= 0) {
    world.state = 'over';
    if (world.score > world.best) world.best = world.score;
    audio.over();
  }
}

function cutTail(world, atIndex, audio) {
  const lost = world.tail.length - atIndex;
  if (lost <= 0) return;
  const seg = world.tail[atIndex];
  world.tail.length = atIndex;
  world.tailTarget = Math.max(CONFIG.tailStart, world.tailTarget - lost);
  world.tailInvuln = CONFIG.tailCutInvuln;
  world.shake = Math.max(world.shake, 6);
  burst(world, seg.x, seg.y, '#b388ff', 16, 220);
  addFloater(world, seg.x, seg.y - 16, 'TAIL CUT -' + lost, '#b388ff');
  world.message = 'TAIL CUT! EAT STARS TO REGROW';
  world.messageTime = 1.4;
  audio.cut();
}

export function triggerDash(world, audio) {
  if (world.dashCooldown > 0 || world.state !== 'playing') return false;
  world.dashCooldown = CONFIG.dashCooldown;
  world.dashTime = CONFIG.dashTime;
  world.dashAngle = world.head.angle;
  world.head.vx += Math.cos(world.head.angle) * CONFIG.dashBoost;
  world.head.vy += Math.sin(world.head.angle) * CONFIG.dashBoost;
  audio.dash();
  return true;
}

export function updateWorld(world, input, dt, audio) {
  world.time += dt;
  if (world.state !== 'playing') {
    // Idle drift on the title screen keeps the backdrop alive.
    for (const p of world.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    world.particles = world.particles.filter((p) => p.life > 0);
    return;
  }
  world.playTime += dt;
  const head = world.head;

  // Steering.
  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  if (ax !== 0 || ay !== 0) {
    const len = Math.hypot(ax, ay);
    head.vx += (ax / len) * CONFIG.accel * dt;
    head.vy += (ay / len) * CONFIG.accel * dt;
  }
  const drag = Math.exp(-CONFIG.drag * dt);
  head.vx *= drag;
  head.vy *= drag;
  const speed = Math.hypot(head.vx, head.vy);
  if (speed > CONFIG.maxSpeed + (world.dashTime > 0 ? CONFIG.dashBoost : 0)) {
    head.vx = (head.vx / speed) * CONFIG.maxSpeed;
    head.vy = (head.vy / speed) * CONFIG.maxSpeed;
  }
  head.x += head.vx * dt;
  head.y += head.vy * dt;
  if (head.x < 24) { head.x = 24; head.vx = Math.abs(head.vx) * 0.4; }
  if (head.x > CONFIG.width - 24) { head.x = CONFIG.width - 24; head.vx = -Math.abs(head.vx) * 0.4; }
  if (head.y < 24) { head.y = 24; head.vy = Math.abs(head.vy) * 0.4; }
  if (head.y > CONFIG.height - 24) { head.y = CONFIG.height - 24; head.vy = -Math.abs(head.vy) * 0.4; }
  if (speed > 40) head.angle = Math.atan2(head.vy, head.vx);

  // Tail follows the head's path.
  const last = world.tail[world.tail.length - 1];
  if (!last || dist2(head.x, head.y, last.x, last.y) >= CONFIG.tailSpacing * CONFIG.tailSpacing) {
    world.tail.push({ x: head.x, y: head.y });
  }
  while (world.tail.length > world.tailTarget) world.tail.shift();
  if (world.tail.length < world.tailTarget) {
    const t = world.tail[world.tail.length - 1] || { x: head.x, y: head.y };
    world.tail.push({ x: t.x, y: t.y });
  }

  // Dash sweep: shatter asteroids inside the whip radius.
  if (world.dashTime > 0) {
    world.dashTime -= dt;
    const cx = head.x + Math.cos(world.dashAngle) * 70;
    const cy = head.y + Math.sin(world.dashAngle) * 70;
    for (let i = world.asteroids.length - 1; i >= 0; i--) {
      const a = world.asteroids[i];
      if (dist2(cx, cy, a.x, a.y) < (CONFIG.dashRadius + a.r) * (CONFIG.dashRadius + a.r)) {
        burst(world, a.x, a.y, '#ffb347', 14, 240);
        world.score += CONFIG.asteroidShatterPoints;
        addFloater(world, a.x, a.y, '+' + CONFIG.asteroidShatterPoints, '#ffb347');
        world.asteroids.splice(i, 1);
        world.asteroids.push(spawnAsteroid(world, true));
      }
    }
  }
  if (world.dashCooldown > 0) world.dashCooldown -= dt;
  if (world.invuln > 0) world.invuln -= dt;
  if (world.tailInvuln > 0) world.tailInvuln -= dt;
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
  if (world.flash > 0) world.flash = Math.max(0, world.flash - dt * 1.4);
  if (world.messageTime > 0) world.messageTime -= dt;

  // Stars.
  for (let i = 0; i < world.stars.length; i++) {
    const s = world.stars[i];
    s.phase += dt * 3;
    if (dist2(head.x, head.y, s.x, s.y) < (CONFIG.headRadius + s.r + 6) * (CONFIG.headRadius + s.r + 6)) {
      eatStar(world, i, audio);
    }
  }

  // Rings drift across; flying the head through the middle pays big.
  world.ringTimer -= dt;
  if (world.ringTimer <= 0) {
    world.ringTimer = CONFIG.ringEverySec + rand(-2, 2);
    world.rings.push(spawnRing(world));
  }
  for (let i = world.rings.length - 1; i >= 0; i--) {
    const r = world.rings[i];
    r.x += r.vx * dt;
    r.hue += dt * 0.05;
    if (r.x < -120 || r.x > CONFIG.width + 120) { world.rings.splice(i, 1); continue; }
    if (!r.passed && dist2(head.x, head.y, r.x, r.y) < (r.r * 0.55) * (r.r * 0.55)) {
      r.passed = true;
      const mult = multiplierFor(world.tail.length);
      const pts = CONFIG.ringPoints * mult;
      world.score += pts;
      burst(world, r.x, r.y, '#ffd700', 22, 260);
      addFloater(world, r.x, r.y - 30, 'RING! +' + pts, '#ffd700');
      audio.ring();
      world.rings.splice(i, 1);
    }
  }

  // Void wisps drift across and eat tail — or a life on a head hit.
  world.wispTimer -= dt;
  if (world.wispTimer <= 0) {
    world.wispTimer = CONFIG.wispEverySec + rand(-3, 3);
    world.wisps.push(spawnWisp(world));
  }
  for (let i = world.wisps.length - 1; i >= 0; i--) {
    const w = world.wisps[i];
    w.x += w.vx * dt;
    w.y += w.vy * dt + Math.sin(world.time * 1.5 + w.phase) * 22 * dt;
    w.phase += dt;
    if (w.x < -160 || w.x > CONFIG.width + 160) { world.wisps.splice(i, 1); continue; }
    if (world.invuln <= 0 && dist2(head.x, head.y, w.x, w.y) < (w.r * 0.7) * (w.r * 0.7)) {
      loseLife(world, audio, 'SWALLOWED BY THE VOID');
      if (world.state !== 'playing') return;
      continue;
    }
    if (world.tailInvuln <= 0) {
      for (let t = world.tail.length - 1; t >= 6; t--) {
        const seg = world.tail[t];
        if (dist2(seg.x, seg.y, w.x, w.y) < (w.r * 0.6) * (w.r * 0.6)) {
          cutTail(world, t, audio);
          break;
        }
      }
    }
  }

  // Asteroids: head hit costs a life, tail hit cuts the tail.
  for (let i = world.asteroids.length - 1; i >= 0; i--) {
    const a = world.asteroids[i];
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.vr * dt;
    if (a.x < -60 || a.x > CONFIG.width + 60 || a.y < -60 || a.y > CONFIG.height + 60) {
      world.asteroids[i] = spawnAsteroid(world, true);
      continue;
    }
    if (world.invuln <= 0 && dist2(head.x, head.y, a.x, a.y) < (CONFIG.headRadius + a.r - 4) * (CONFIG.headRadius + a.r - 4)) {
      burst(world, a.x, a.y, '#ff8a5c', 18, 260);
      world.asteroids[i] = spawnAsteroid(world, true);
      loseLife(world, audio, 'HEAD-ON WITH A ROCK');
      if (world.state !== 'playing') return;
      continue;
    }
    if (world.tailInvuln <= 0) {
      for (let t = world.tail.length - 1; t >= 6; t--) {
        const seg = world.tail[t];
        if (dist2(seg.x, seg.y, a.x, a.y) < (a.r * 0.85) * (a.r * 0.85)) {
          burst(world, a.x, a.y, '#ff8a5c', 12, 200);
          world.asteroids[i] = spawnAsteroid(world, true);
          cutTail(world, t, audio);
          break;
        }
      }
    }
  }

  // Particles and floaters decay.
  for (const p of world.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= Math.exp(-2 * dt);
    p.vy *= Math.exp(-2 * dt);
    p.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);
  for (const f of world.floaters) {
    f.y -= 34 * dt;
    f.life -= dt * 0.9;
  }
  world.floaters = world.floaters.filter((f) => f.life > 0);
}
