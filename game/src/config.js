// Comet Tail — every tuning number in one place.
// The comet eats stars to grow its tail. Tail length sets the score
// multiplier, and the tail is also the comet's weak spot: an asteroid
// that clips the tail cuts it, while one that hits the head costs a life.
export const CONFIG = {
  width: 1280,
  height: 720,
  // Steering: acceleration toward the held direction, then drag.
  accel: 1500,
  maxSpeed: 430,
  drag: 2.4,
  headRadius: 15,
  // Tail: one recorded point every few pixels of travel.
  tailSpacing: 9,
  tailStart: 14,
  tailMax: 150,
  tailPerStar: 4,
  // Multiplier: +1 for every 18 tail segments, capped at x8.
  multStep: 18,
  multMax: 8,
  // Scoring.
  starPoints: 10,
  ringPoints: 120,
  asteroidShatterPoints: 25,
  waveBonus: 150,
  starsPerWave: 18,
  // Lives and hazards.
  lives: 3,
  headHitInvuln: 1.6,
  tailCutInvuln: 0.7,
  // Dash (tail-whip): a sweep that shatters nearby asteroids.
  dashCooldown: 2.2,
  dashTime: 0.28,
  dashRadius: 190,
  dashBoost: 520,
  // Spawning.
  starCount: 26,
  ringEverySec: 9,
  wispEverySec: 14,
  asteroidBase: 5,
  asteroidPerWave: 2,
  asteroidSpeedBase: 48,
  asteroidSpeedPerWave: 9,
};

export function multiplierFor(tailLength) {
  return Math.min(CONFIG.multMax, 1 + Math.floor(tailLength / CONFIG.multStep));
}
