// Comet Tail — ambient trail sparks: the comet sheds a few glowing motes
// as it flies, so the tail always feels alive even between star pickups.
export function emitTrail(world, dt) {
  if (world.state !== 'playing') return;
  const speed = Math.hypot(world.head.vx, world.head.vy);
  if (speed < 60) return;
  const chance = dt * 22;
  if (Math.random() > chance) return;
  const back = Math.atan2(world.head.vy, world.head.vx) + Math.PI;
  const spread = (Math.random() - 0.5) * 0.9;
  const a = back + spread;
  const s = 30 + Math.random() * 70;
  world.particles.push({
    x: world.head.x + Math.cos(a) * 12,
    y: world.head.y + Math.sin(a) * 12,
    vx: Math.cos(a) * s,
    vy: Math.sin(a) * s,
    life: 0.35 + Math.random() * 0.3,
    maxLife: 0.65,
    size: 1.5 + Math.random() * 2.5,
    color: Math.random() < 0.5 ? '#7df9ff' : '#ffd666',
  });
}
