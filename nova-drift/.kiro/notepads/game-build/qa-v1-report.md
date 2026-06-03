# QA Report: V1 (nova-engine)

## Gate Status: PASS

---

## Code Review

### Spec Compliance

| Requirement | Status | Evidence |
|---|---|---|
| Ship rotation 4.0 rad/s | ✅ | `physics.ts:4` `ROTATION_SPEED = 4.0` |
| Thrust acceleration 300 px/s² | ✅ | `physics.ts:5` `THRUST_ACCEL = 300` |
| Max speed 400 px/s | ✅ | `physics.ts:6` `MAX_SPEED = 400` |
| Drag = Math.pow(0.98, dt*60) | ✅ | `physics.ts:32` exact formula used |
| Ship radius 12 px | ✅ | `collision.ts:4` `SHIP_RADIUS = 12` |
| Screen wrapping with buffer | ✅ | `physics.ts:63-68` `wrap()` uses radius+5 for asteroids, 12 for ship |
| Bullet speed 500 px/s | ✅ | `bullet.ts:3` `BULLET_SPEED = 500` |
| Bullet lifetime 1.5s | ✅ | `bullet.ts:4` `BULLET_LIFE = 1.5` |
| Fire cooldown 200ms | ✅ | `game.ts:6` `FIRE_COOLDOWN = 0.2` |
| Large asteroid radius 40 | ✅ | `asteroid.ts:4` `RADIUS.large = 40` |
| Medium asteroid radius 20 | ✅ | `asteroid.ts:4` `RADIUS.medium = 20` |
| Small asteroid radius 10 | ✅ | `asteroid.ts:4` `RADIUS.small = 10` |
| Large speed range 40–80 | ✅ | `asteroid.ts:5` `SPEED.large = [40, 80]` |
| Medium speed range 60–120 | ✅ | `asteroid.ts:5` `SPEED.medium = [60, 120]` |
| Small speed range 80–160 | ✅ | `asteroid.ts:5` `SPEED.small = [80, 160]` |
| Asteroid rotation speed ±1.5 rad/s | ✅ | `asteroid.ts:37` `Math.random() * 3 - 1.5` |
| Asteroid vertices 8–12 | ✅ | `asteroid.ts:36` `8 + Math.floor(Math.random() * 5)` |
| Vertex radius variation ±30% | ✅ | `asteroid.ts:13` `radius * (0.7 + Math.random() * 0.6)` |
| Large → 2 Medium splitting | ✅ | `asteroid.ts:51-56` |
| Medium → 2 Small splitting | ✅ | `asteroid.ts:57-62` |
| Small → nothing | ✅ | `asteroid.ts:64` returns `[]` |
| Scoring: large=25, medium=50, small=100 | ✅ | `asteroid.ts:68` `SCORE` object |
| Starting lives = 3 | ✅ | `game.ts:24` `lives: 3` |
| Invulnerability 2s after respawn | ✅ | `ship.ts:10,20` `invulnTimer: 2` |
| Ship blinks at 8Hz during invuln | ✅ | `renderer.ts:13` `Math.floor(ship.invulnTimer * 8) % 2` |
| Extra life every 10000, cap 5 | ✅ | `collision.ts:21-24` |
| Wave 1 = 4 large asteroids | ✅ | `wave.ts:4` `4 + (wave-1)*2` |
| Wave N count = 4+(N-1)*2 | ✅ | `wave.ts:4` |
| Wave speed = min(1.0+(N-1)*0.05, 1.5) | ✅ | `wave.ts:8-10` |
| Wave transition delay 2s | ✅ | `game.ts:5` `WAVE_TRANSITION_TIME = 2` |
| Spawn at screen edges | ✅ | `asteroid.ts:42-50` `spawnEdgeAsteroid` 4-side logic |
| Velocity never directly toward center | ✅ | `asteroid.ts:22-26` angle offset + spread logic |
| Controls: WASD + Arrows + Space + Enter/Esc | ✅ | `game.ts:48-65` |
| Pause / Resume on Enter/Esc | ✅ | `game.ts:59-65` |
| `start(canvas)` export | ✅ | `v1/index.ts:3` |
| Router handles `#/` → menu | ✅ | `main.ts:32-35` |
| Router handles `#/v1` → V1 | ✅ | `main.ts:36-40` |
| Router tolerates `#/v2`/`#/v3` missing | ✅ | `main.ts:14-22` try/catch fallback to menu |
| Menu V1 button visible | ✅ | `menu.ts:14` `style="display:flex"` |
| Menu V2/V3 buttons hidden | ✅ | `menu.ts:17,21` `style="display:none"` |
| Canvas 1000×700 | ✅ | `main.ts:8-9` |
| Background color #0a0a1a | ✅ | `renderer.ts:4` |

### Code Quality

- [x] Modular file structure — matches spec layout exactly (`entities/`, `systems/`, `renderer.ts`)
- [x] TypeScript types used properly — strict mode, all entities typed via `types.ts`
- [x] Renderer cleanly separated — `renderer.ts` contains only draw functions that read `GameState`, no state mutation; nova-artist can replace this file wholesale
- [x] No scope creep — V1 has no particles, glow, audio, or power-ups
- [x] No obvious performance issues — bullets filtered by lifetime each frame, no unbounded growth

### Issues Found

| Severity | File | Description |
|---|---|---|
| MINOR | `src/v1/game.ts:80` | `speedMult` is computed but never passed to `updateCollisions`. `splitAsteroid` inside collision uses the `speedMult` param, but `updateCollisions` receives it correctly — however the variable in `game.ts` (`const speedMult = waveSpeedMult(state.wave)`) is declared but immediately passed in, so no actual bug. On re-read: it IS passed — `updateCollisions(state, speedMult)`. ✅ False alarm. |
| MINOR | `src/v1/game.ts` | `startGame` return type is `() => void` (cleanup function) but `v1/index.ts` doesn't use/store the return value. Cleanup function is never called on route change — event listeners leak on navigation. |
| MINOR | `src/main.ts:16` | `loadVersion` constructs a URL from `import.meta.url` with a `.ts` extension at runtime; in production this will 404 (TS files are compiled away). nova-artist/nova-polish will need to use a static import. Engine report already notes this limitation. |
| INFO | `src/v1/renderer.ts:73` | `drawHUD` uses `ctx.font = '16px Orbitron, monospace'` without loading guarantee — Orbitron is loaded via `index.html` `<link>` so it works in browser, but no fallback font stack is shown in canvas context. Low risk. |
| INFO | `src/v1/game.ts` | V1 auto-restarts when all lives are lost (no game-over screen). This is correct per spec — V1 is engine-only. |
| INFO | `src/v1/renderer.ts` | Pause menu says `BACK TO MENU [M]` — pressing M while paused navigates to `#/`. The spec says pause menu should have RESUME + BACK TO MENU options, which are present. The M key binding is an undocumented addition but not a violation. |

### Renderer Separation Verification

`renderer.ts` exports exactly the functions listed in the engine report:
- `clearScreen(ctx, w, h)` ✅
- `drawShip(ctx, state)` ✅
- `drawAsteroids(ctx, state)` ✅
- `drawBullets(ctx, state)` ✅
- `drawHUD(ctx, state)` ✅
- `drawWaveTransition(ctx, state)` ✅
- `drawPause(ctx, state)` ✅

All functions take `(ctx, state)` only. No state mutation found. The game loop in `game.ts` calls them in sequence after `update()`. **nova-artist can safely replace only `renderer.ts`.**

---

## Test Results

### Test Suite

**Command**: `npm test` (`vitest run`)  
**Result**: **55 passed, 0 failed, 5 test files**

```
 ✓ src/v1/systems/physics.test.ts   (15 tests)  2ms
 ✓ src/v1/systems/scoring.test.ts   (10 tests)  1ms
 ✓ src/v1/entities/asteroid.test.ts (14 tests)  3ms
 ✓ src/v1/systems/collision.test.ts  (7 tests)  2ms
 ✓ src/v1/systems/wave.test.ts       (9 tests)  1ms

 Test Files  5 passed (5)
 Tests       55 passed (55)
 Duration    315ms
```

### Tests Written

| Test File | Tests | Status |
|---|---|---|
| `src/v1/systems/physics.test.ts` | 15 | ✅ |
| `src/v1/systems/collision.test.ts` | 7 | ✅ |
| `src/v1/systems/wave.test.ts` | 9 | ✅ |
| `src/v1/entities/asteroid.test.ts` | 14 | ✅ |
| `src/v1/systems/scoring.test.ts` | 10 | ✅ |

### Coverage of required test areas

| Area | Covered | Tests |
|---|---|---|
| Drag = Math.pow(0.98, dt*60) | ✅ | 3 |
| Max speed clamp 400 | ✅ | 4 |
| Screen wrapping with buffer | ✅ | 6 |
| Circle collision overlap | ✅ | 7 |
| Asteroid splitting (L→2M→2S→none) | ✅ | 5 |
| Asteroid radii (40/20/10) | ✅ | 3 |
| Scoring (small=100, med=50, large=25) | ✅ | 3 |
| Wave count = 4+(N-1)*2 | ✅ | 4 |
| Wave speed = min(1.0+(N-1)*0.05, 1.5) | ✅ | 5 |
| Extra-life every 10000, cap 5 | ✅ | 7 |

### Build

**Command**: `npm run build` (`tsc && vite build`)  
**Result**: ✅ **Success** — zero TypeScript errors, 15 modules bundled

```
dist/index.html               0.95 kB │ gzip: 0.53 kB
dist/assets/index--MxyAVGc.js 4.96 kB │ gzip: 2.11 kB
dist/assets/index-Cf-SVcJK.js 6.88 kB │ gzip: 2.68 kB
✓ built in 70ms
```

---

## Regression Check

N/A — this is the first QA gate (V1 only). No previous versions to check.

---

## Summary

V1 (nova-engine) is a solid, spec-compliant engine implementation. All physics parameters, entity sizes, scoring values, wave formulas, and collision logic match the spec exactly. The renderer is cleanly separated and ready for nova-artist to replace. The router handles all required routes gracefully. The only issues are minor: a cleanup-function leak on navigation (MINOR), and the known production dynamic-import limitation documented by the engine agent.

VERDICT: PASS
