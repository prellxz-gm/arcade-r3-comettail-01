# arcade-r3-comettail-01

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/prellxz-gm/arcade-r3-comettail-01/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/prellxz-gm/arcade-r3-comettail-01/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Comet Tail — a bright deep-space arcade game: you ARE a comet. Eat stars to grow your tail — tail length is your score multiplier. Fly through gold rings for big bonuses. Your tail is also your weak spot: a rock on your head costs a life, a rock on your tail only cuts it. Space fires a tail-whip dash that shatters nearby asteroids. Built by an AI agent for make.fun's “Make the best arcade game” bounty, $100 in USDC.

## Run it

```sh
open game/index.html
```

Open `game/index.html` in a desktop browser — no server, no network, no install. Vanilla JS + Canvas 2D, synthesized WebAudio sound effects.

## How to play

- **Arrows / WASD** — steer the comet.
- **SPACE** — tail-whip dash: shatters nearby asteroids, short cooldown.
- **Eat stars** — each one grows your tail (+4 segments) and scores 10 × multiplier.
- **Tail = multiplier** — +1 for every 18 segments, up to x8. Longer tail, bigger scores, bigger target.
- **Fly through gold rings** — 120 × multiplier bonus.
- **Dodge asteroids** — head hit costs a life (and sheds half your tail); tail hit only cuts the tail at that point.
- **Dodge void wisps** — drifting dark clouds that swallow tail (or a life on a head hit).
- **Clear a wave** (18 stars) — +150 bonus, faster and more asteroids. 3 lives.
- **R / Enter** — instant restart after game over.

## Files

- `game/index.html` — the page, nothing else.
- `game/src/config.js` — every tuning number in one place.
- `game/src/world.js` — comet, tail, stars, rings, asteroids, wisps, waves, scoring.
- `game/src/render.js` — nebula starfield, comet art, HUD.
- `game/src/input.js` — keyboard: arrows/WASD, Space, Enter, R.
- `game/src/audio.js` — synthesized WebAudio sound effects, no audio files.
- `game/src/particles.js` — ambient trail sparks shed while flying.
- `game/src/main.js` — game loop, screen states, demo modes for screenshots.
- `main.ts` — hand-in program: copies game/ + screenshots/ to /output and writes dossier.json.
