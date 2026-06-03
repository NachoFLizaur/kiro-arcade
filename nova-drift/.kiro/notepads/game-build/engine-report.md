# Engine Build Report

## Files Created

### Project scaffold
- `package.json` — Vite + TypeScript dev deps, `npm run dev` / `npm run build`
- `tsconfig.json` — strict TypeScript, bundler module resolution
- `vite.config.ts` — minimal Vite config with `base: './'`
- `index.html` — loads Orbitron font, full-page dark canvas host

### Router & Menu
- `src/main.ts` — URL hash router; `#/` → menu, `#/v1` → V1 (static import), `#/v2`/`#/v3` → runtime dynamic import via `import.meta.url` base path so Vite build never fails when v2/v3 don't exist
- `src/menu.ts` — dark (#0a0a1a) neon main menu; exports `showMenu(container)` and `enableVersionButton(version)`. V2/V3 buttons present in DOM but `style="display:none"` — later agents call `enableVersionButton('v2')` or set `style.display='flex'` on `[data-version="v2"]`

### V1 — Core Engine
- `src/v1/index.ts` — exports `start(canvas: HTMLCanvasElement): void`
- `src/v1/types.ts` — `Vec2`, `Ship`, `Asteroid`, `AsteroidSize`, `Bullet`, `GameState`, `InputState`, `GamePhase`
- `src/v1/game.ts` — RAF game loop, delta-time, input handling, fire cooldown, wave clear detection, dead-timer auto-restart, pause toggle
- `src/v1/renderer.ts` — pure draw functions reading GameState; no side effects on state
- `src/v1/entities/ship.ts` — `createShip`, `respawnShip`
- `src/v1/entities/asteroid.ts` — `createAsteroid`, `spawnEdgeAsteroid`, `splitAsteroid`, `SCORE`
- `src/v1/entities/bullet.ts` — `createBullet`
- `src/v1/systems/physics.ts` — rotation, thrust, drag, max-speed clamp, wrap, bullet/asteroid movement; all dt-scaled
- `src/v1/systems/collision.ts` — bullet→asteroid (score + split), ship→asteroid (life loss / respawn), extra-life logic
- `src/v1/systems/wave.ts` — `waveAsteroidCount`, `waveSpeedMult`, `spawnWave`

## Architecture Decisions

- **Renderer is purely a reader**: `renderer.ts` functions only take `(ctx, state)` — they never mutate state. nova-artist can wholesale replace the file.
- **Dynamic import workaround**: V2/V3 imports use a runtime-constructed URL from `import.meta.url` + `/* @vite-ignore */` so neither `tsc` nor Vite's bundler tries to resolve them at build time.
- **Menu visibility toggle**: V2/V3 buttons use `data-version` attributes and inline `display:none`. To reveal: `document.querySelector('[data-version="v2"]').style.display='flex'` or call the exported `enableVersionButton('v2')`.

## Router & Menu

Hash routing in `src/main.ts`:
- `#/` or empty → `showMenu(app)`
- `#/v1` → static `import('./v1/index')` then `start(canvas)`
- `#/v2`/`#/v3` → `loadVersion('v2/index.ts', canvas)` — runtime URL, fails gracefully to menu

## Version Entry Point

```typescript
// src/v1/index.ts
export function start(canvas: HTMLCanvasElement): void
```

V2/V3 must export the same signature.

## Rendering Module

Exported functions nova-artist should reimplement in `src/v2/renderer.ts`:

```typescript
clearScreen(ctx, w, h)
drawShip(ctx, state)
drawAsteroids(ctx, state)
drawBullets(ctx, state)
drawHUD(ctx, state)
drawWaveTransition(ctx, state)
drawPause(ctx, state)
```

All functions read from `GameState` only. The game loop in `game.ts` calls them in order.

## Entity Types

| Entity | Key fields |
|--------|-----------|
| `Ship` | pos, vel, angle, thrusting, invulnTimer, dead |
| `Asteroid` | pos, vel, size, radius, rotation, rotSpeed, vertices (relative Vec2[]) |
| `Bullet` | pos, vel, life |

Asteroid `vertices` are pre-computed at creation as relative offsets (unit polygon scaled to radius ±30%). Renderer translates to asteroid pos and rotates by `rotation`.

## Physics (per spec)

| Parameter | Value |
|-----------|-------|
| Rotation | 4.0 rad/s |
| Thrust | 300 px/s² |
| Max speed | 400 px/s |
| Drag | `Math.pow(0.98, dt*60)` |
| Ship radius | 12 px |
| Bullet speed | 500 px/s, lifetime 1.5s, cooldown 200ms |

## How to Run

```bash
npm install
npm run dev     # → http://localhost:5173
# Navigate to #/ for menu, #/v1 for game
npm run build   # production build — passes with zero errors
```

## Known Limitations / Notes for Next Agents

- The `loadVersion` function in `main.ts` works in dev (Vite serves raw TS) but in a production build v2/v3 modules won't be in the bundle. nova-artist and nova-polish should update `main.ts` to add a static import for their version (mirroring how v1 is imported), or the existing loadVersion pattern can be swapped for a static import after their directories exist.
- V1 has no start screen or game-over screen — gameplay begins immediately on `#/v1` and auto-restarts after 2s when lives run out.
- Pause menu shows `BACK TO MENU [M]` — pressing M while paused navigates to `#/`.
