// Comet Tail — all drawing: nebula starfield, comet head and tail, stars,
// rings, asteroids, wisps, particles, and the HUD (score top-center,
// hearts top-left, wave top-right, tail/multiplier meter).
import { CONFIG, multiplierFor } from './config.js';

// A fixed dense starfield so the backdrop is identical every frame.
const FIELD_STARS = [];
for (let i = 0; i < 260; i++) {
  FIELD_STARS.push({
    x: Math.random() * CONFIG.width,
    y: Math.random() * CONFIG.height,
    r: Math.random() * 1.7 + 0.4,
    tw: Math.random() * Math.PI * 2,
    warm: Math.random() < 0.3,
  });
}
// Soft nebula bands: fixed blobs of violet/indigo/teal.
const NEBULAE = [
  { x: 180, y: 130, r: 260, c: '88,60,220' },
  { x: 1080, y: 180, r: 300, c: '40,90,200' },
  { x: 640, y: 620, r: 320, c: '120,50,180' },
  { x: 1150, y: 600, r: 220, c: '20,140,160' },
  { x: 320, y: 480, r: 200, c: '70,60,210' },
];

function drawHeart(ctx, x, y, size, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-11, -4, -6, -13, 0, -6);
  ctx.bezierCurveTo(6, -13, 11, -4, 0, 5);
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = '#ff4d6d';
    ctx.shadowColor = '#ff4d6d';
    ctx.shadowBlur = 12;
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawBackground(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  g.addColorStop(0, '#0b0626');
  g.addColorStop(0.55, '#120a38');
  g.addColorStop(1, '#0a1030');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  for (const n of NEBULAE) {
    const rg = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r);
    rg.addColorStop(0, `rgba(${n.c},0.34)`);
    rg.addColorStop(1, `rgba(${n.c},0)`);
    ctx.fillStyle = rg;
    ctx.fillRect(n.x - n.r, n.y - n.r, n.r * 2, n.r * 2);
  }
  for (const s of FIELD_STARS) {
    const a = 0.45 + 0.4 * Math.sin(world.time * 1.4 + s.tw);
    ctx.globalAlpha = Math.max(0.1, a);
    ctx.fillStyle = s.warm ? '#ffe9b8' : '#cfe4ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawTail(ctx, world) {
  const tail = world.tail;
  if (tail.length < 2) return;
  for (let i = tail.length - 1; i >= 1; i--) {
    const t = i / tail.length;
    const a = tail[i];
    const b = tail[i - 1];
    ctx.strokeStyle = `rgba(125,249,255,${(0.12 + 0.75 * t).toFixed(3)})`;
    ctx.lineWidth = 2 + 13 * t;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Golden core line down the tail's spine.
  ctx.strokeStyle = 'rgba(255,214,102,0.85)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = tail.length - 1; i >= 0; i -= 2) {
    const p = tail[i];
    if (i === tail.length - 1) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.stroke();
}

function drawHead(ctx, world) {
  const head = world.head;
  ctx.save();
  ctx.translate(head.x, head.y);
  if (world.invuln > 0 && Math.floor(world.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.rotate(head.angle);
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 44);
  glow.addColorStop(0, 'rgba(125,249,255,0.85)');
  glow.addColorStop(0.4, 'rgba(255,214,102,0.35)');
  glow.addColorStop(1, 'rgba(255,214,102,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  // Comet head: a bright teardrop pointing along the flight angle.
  ctx.fillStyle = '#eafcff';
  ctx.shadowColor = '#7df9ff';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.quadraticCurveTo(2, -15, -14, -8);
  ctx.quadraticCurveTo(-6, 0, -14, 8);
  ctx.quadraticCurveTo(2, 15, 22, 0);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffd666';
  ctx.beginPath();
  ctx.arc(8, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDashSweep(ctx, world) {
  if (world.dashTime <= 0) return;
  const head = world.head;
  const cx = head.x + Math.cos(world.dashAngle) * 70;
  const cy = head.y + Math.sin(world.dashAngle) * 70;
  const frac = world.dashTime / CONFIG.dashTime;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.55 * frac;
  ctx.strokeStyle = '#ffd666';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(cx, cy, CONFIG.dashRadius * (1.1 - frac * 0.25), world.dashAngle - 1.1, world.dashAngle + 1.1);
  ctx.stroke();
  ctx.strokeStyle = '#7df9ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, CONFIG.dashRadius * 0.8, world.dashAngle - 1.3, world.dashAngle + 1.3);
  ctx.stroke();
  ctx.restore();
}

function drawStars(ctx, world) {
  for (const s of world.stars) {
    const pulse = 0.75 + 0.25 * Math.sin(s.phase);
    const r = s.r * pulse;
    ctx.save();
    ctx.shadowColor = s.hue < 0.5 ? '#ffe066' : '#7df9ff';
    ctx.shadowBlur = 14;
    ctx.fillStyle = s.hue < 0.5 ? '#ffe066' : '#9df3ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.x - r - 5, s.y);
    ctx.lineTo(s.x + r + 5, s.y);
    ctx.moveTo(s.x, s.y - r - 5);
    ctx.lineTo(s.x, s.y + r + 5);
    ctx.stroke();
    ctx.restore();
  }
}

function drawRings(ctx, world) {
  for (const r of world.rings) {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 22;
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, r.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#fff3b0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r.r - 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#fff3b0';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FLY THROUGH', 0, -r.r - 12);
    ctx.restore();
  }
}

function drawAsteroids(ctx, world) {
  for (const a of world.asteroids) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.shadowColor = '#ff8a5c';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#5a4636';
    ctx.strokeStyle = '#c98a5e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    const n = 9;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2;
      const rr = a.r * (0.82 + 0.18 * Math.sin(a.seed + i * 2.7));
      const px = Math.cos(ang) * rr;
      const py = Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#3a2d22';
    ctx.beginPath();
    ctx.arc(-a.r * 0.25, -a.r * 0.15, a.r * 0.22, 0, Math.PI * 2);
    ctx.arc(a.r * 0.3, a.r * 0.3, a.r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawWisps(ctx, world) {
  for (const w of world.wisps) {
    ctx.save();
    ctx.translate(w.x, w.y);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w.r);
    g.addColorStop(0, 'rgba(30,10,60,0.92)');
    g.addColorStop(0.7, 'rgba(60,20,110,0.55)');
    g.addColorStop(1, 'rgba(60,20,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, w.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(179,136,255,0.8)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, w.r * 0.8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#c9a7ff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VOID', 0, 4);
    ctx.restore();
  }
}

function drawParticles(ctx, world) {
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

export function drawHud(ctx, world) {
  // Top bar: translucent strip so the HUD reads at any thumbnail size.
  ctx.fillStyle = 'rgba(8,6,28,0.55)';
  ctx.fillRect(0, 0, CONFIG.width, 64);
  // Lives: hearts, top-left.
  for (let i = 0; i < CONFIG.lives; i++) {
    drawHeart(ctx, 34 + i * 36, 34, 26, i < world.lives);
  }
  // Score: big, top-center.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 40px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.shadowColor = '#7df9ff';
  ctx.shadowBlur = 12;
  ctx.fillText(String(world.score), CONFIG.width / 2, 46);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#9df3ff';
  ctx.fillText('S C O R E', CONFIG.width / 2, 60);
  // Wave: top-right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd666';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('WAVE ' + world.wave, CONFIG.width - 24, 42);
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.fillStyle = '#ffe9b8';
  ctx.fillText(world.starsEaten + ' STARS EATEN', CONFIG.width - 24, 60);
  // Tail / multiplier meter: bottom-left, always visible in play.
  const mult = multiplierFor(world.tail.length);
  const frac = Math.min(1, world.tail.length / CONFIG.tailMax);
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(8,6,28,0.55)';
  ctx.fillRect(16, CONFIG.height - 66, 300, 50);
  ctx.fillStyle = '#b388ff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('TAIL  x' + mult, 28, CONFIG.height - 36);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(120, CONFIG.height - 52, 180, 12);
  ctx.fillStyle = mult >= 4 ? '#ffd666' : '#7df9ff';
  ctx.fillRect(120, CONFIG.height - 52, 180 * frac, 12);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(world.tail.length + ' / ' + CONFIG.tailMax + ' segments', 120, CONFIG.height - 26);
  // Dash cooldown: bottom-right.
  const ready = world.dashCooldown <= 0;
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(8,6,28,0.55)';
  ctx.fillRect(CONFIG.width - 216, CONFIG.height - 58, 200, 42);
  ctx.fillStyle = ready ? '#7df9ff' : 'rgba(255,255,255,0.5)';
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.fillText(ready ? 'SPACE — TAIL-WHIP READY' : 'WHIP ' + world.dashCooldown.toFixed(1) + 's', CONFIG.width - 28, CONFIG.height - 30);
  // Center message (wave change, tail cut, death reason).
  if (world.messageTime > 0 && world.message) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.shadowColor = '#b388ff';
    ctx.shadowBlur = 14;
    ctx.fillText(world.message, CONFIG.width / 2, 116);
    ctx.shadowBlur = 0;
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(8,6,28,0.62)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7df9ff';
  ctx.shadowColor = '#7df9ff';
  ctx.shadowBlur = 24;
  ctx.font = 'bold 84px system-ui, sans-serif';
  ctx.fillText('COMET TAIL', CONFIG.width / 2, 250);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Eat stars to grow your tail — your tail IS your multiplier.', CONFIG.width / 2, 310);
  ctx.fillStyle = '#ffd666';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Rocks on your HEAD cost a life. Rocks on your TAIL only cut it.', CONFIG.width / 2, 348);
  ctx.fillStyle = '#ffffff';
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Fly through gold RINGS for big bonuses.  SPACE = tail-whip dash.', CONFIG.width / 2, 386);
  ctx.fillStyle = '#9df3ff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('Arrows / WASD to steer  •  SPACE to dash', CONFIG.width / 2, 440);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffd666';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText('PRESS ENTER TO FLY', CONFIG.width / 2, 520);
  }
}

function drawGameOver(ctx, world) {
  ctx.fillStyle = 'rgba(8,6,28,0.72)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff5d73';
  ctx.shadowColor = '#ff5d73';
  ctx.shadowBlur = 22;
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText('GAME OVER', CONFIG.width / 2, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.fillText('FINAL SCORE', CONFIG.width / 2, 310);
  ctx.fillStyle = '#ffd666';
  ctx.shadowColor = '#ffd666';
  ctx.shadowBlur = 18;
  ctx.font = 'bold 88px system-ui, sans-serif';
  ctx.fillText(String(world.score), CONFIG.width / 2, 400);
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#9df3ff';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('BEST  ' + world.best + '    •    WAVE ' + world.wave + '    •    ' + world.starsEaten + ' STARS', CONFIG.width / 2, 460);
  const blink = Math.floor(world.time * 2) % 2 === 0;
  if (blink) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px system-ui, sans-serif';
    ctx.fillText('PRESS R TO FLY AGAIN', CONFIG.width / 2, 540);
  }
}

export function drawWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawBackground(ctx, world);
  drawRings(ctx, world);
  drawStars(ctx, world);
  drawWisps(ctx, world);
  drawAsteroids(ctx, world);
  drawTail(ctx, world);
  drawDashSweep(ctx, world);
  drawHead(ctx, world);
  drawParticles(ctx, world);
  ctx.restore();
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,60,80,${(world.flash * 0.4).toFixed(3)})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }
  if (world.state === 'playing' || world.state === 'over') drawHud(ctx, world);
  if (world.state === 'title') drawTitle(ctx, world);
  if (world.state === 'over') drawGameOver(ctx, world);
}
