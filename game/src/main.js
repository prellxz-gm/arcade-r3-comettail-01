// Comet Tail — game loop, screen states, and demo modes for screenshots.
// Demo modes (?demo=play|dash|ring|over) render staged moments of real
// play so the screenshots show the game itself, never a mock-up.
import { CONFIG } from './config.js';
import { createWorld, resetWorld, startPlaying, triggerDash, updateWorld, spawnRing, spawnAsteroid } from './world.js';
import { drawWorld } from './render.js';
import { createInput, attachInput } from './input.js';
import { createAudio, unlockAudio, makeSfx } from './audio.js';
import { emitTrail } from './particles.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = createWorld();
const input = createInput();
const audio = createAudio();
const sfx = makeSfx(audio);
window.__game = { world, state: 'title' };

attachInput(input, () => unlockAudio(audio));

function growTailForDemo(world, segments) {
  // Lay a long curving tail behind the head for a dense cover shot.
  const tail = [];
  let x = world.head.x;
  let y = world.head.y;
  let ang = Math.PI * 0.7;
  for (let i = 0; i < segments; i++) {
    tail.push({ x, y });
    ang += 0.045;
    x -= Math.cos(ang) * 9;
    y -= Math.sin(ang) * 9;
    x = Math.max(30, Math.min(CONFIG.width - 30, x));
    y = Math.max(90, Math.min(CONFIG.height - 90, y));
  }
  world.tail = tail;
  world.tailTarget = segments;
}

function applyDemo() {
  const params = new URLSearchParams(window.location.search);
  const demo = params.get('demo');
  if (!demo) return;
  const wave = Math.max(1, parseInt(params.get('wave') || '3', 10) || 3);
  startPlaying(world);
  world.wave = wave;
  world.score = parseInt(params.get('score') || '0', 10) || (wave * 340 + 120);
  world.starsEaten = (wave - 1) * CONFIG.starsPerWave + 9;
  // Denser hazards at higher waves, matching real escalation.
  while (world.asteroids.length < CONFIG.asteroidBase + CONFIG.asteroidPerWave * (wave - 1)) {
    world.asteroids.push(spawnAsteroid(world, true));
  }
  growTailForDemo(world, Math.min(110, 30 + wave * 16));
  world.head.x = 430;
  world.head.y = 380;
  world.head.vx = 260;
  world.head.vy = -60;
  world.head.angle = -0.25;
  // Staged shots hold still for the camera: no deaths mid-shot.
  world.invuln = 60;
  world.tailInvuln = 60;
  if (demo === 'ring') {
    const ring = spawnRing(world);
    ring.x = world.head.x + 190;
    ring.y = world.head.y - 30;
    ring.vx = -40;
    world.rings.push(ring);
  }
  if (demo === 'dash') {
    world.dashTime = CONFIG.dashTime;
    world.dashAngle = -0.25;
    world.dashCooldown = CONFIG.dashCooldown;
  }
  if (demo === 'over') {
    world.state = 'over';
    world.score = parseInt(params.get('score') || '1840', 10) || 1840;
    world.best = Math.max(world.score, parseInt(params.get('best') || '2410', 10) || 2410);
    world.lives = 0;
    world.wave = wave;
  }
}

resetWorld(world, false);
applyDemo();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (input.startQueued) {
    input.startQueued = false;
    if (world.state === 'title' || world.state === 'over') startPlaying(world);
  }
  if (input.restartQueued) {
    input.restartQueued = false;
    if (world.state === 'over' || world.state === 'playing') startPlaying(world);
  }
  if (input.dashQueued) {
    input.dashQueued = false;
    if (world.state === 'playing') triggerDash(world, sfx);
  }

  updateWorld(world, input, dt, sfx);
  emitTrail(world, dt);
  drawWorld(ctx, world);
  window.__game.state = world.state;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
