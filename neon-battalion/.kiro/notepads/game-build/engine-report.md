# Engine Build Report

## Files Created

### Project Root
- `package.json` — Vite + TypeScript devDependencies only
- `tsconfig.json` — strict mode, ESNext modules, bundler resolution
- `vite.config.ts` — minimal config, `base: './'`
- `index.html` — 1000×700 canvas, Press Start 2P font, menu overlay DOM, loads `src/main.ts`

### src/
- `src/main.ts` — Hash router: `#/` → menu, `#/v1` → V1, `#/v2`/`#/v3` → dynamic import with `/* @vite-ignore */` + try/catch (shows "COMING SOON" if module missing)
- `src/menu.ts` — `showMenu()` function, reads `window.__V2_READY__` / `window.__V3_READY__` flags to enable buttons; exposes `window.enableVersion('v2'|'v3')` for runtime unlock

### src/v1/
- `types.ts` — `Vec2`, `AABB`, `InvaderType`, `BulletOwner`, `GamePhase`, `GameState`
- `index.ts` — exports `start(canvas): () => void` (returns cleanup function)
- `game.ts` — game loop (rAF + delta-time, clamped to 1/30s), state machine (PLAYING/PAUSED/WAVE_TRANSITION/GAME_OVER), input handling, scoring, extra lives, auto-restart
- `renderer.ts` — plain white/grey shapes, no effects; exports: `clearScreen`, `drawCannon`, `drawFormation`, `drawBullets`, `drawBarriers`, `drawUFO`, `drawHUD`, `drawPause`, `drawWaveTransition`
- `entities/cannon.ts` — movement 300px/s, bounds 20px, fire cooldown 300ms, max 1 player bullet, 2s invulnerability (8Hz blink), respawn at center
- `entities/invader.ts` — type/row/col/position/alive/points; `rowToType()`, `invaderPoints()`
- `entities/formation.ts` — 5×11 grid, march right→drop→left→drop, +5% speed per kill, random bottom-row shooter (max 3 invader bullets), `allDead()`, `anyInvaderReachedPlayer()`
- `entities/bullet.ts` — player (500px/s up) and invader (250px/s down) bullets, auto-deactivate off-screen
- `entities/barrier.ts` — 4 barriers, 20×16 block grid (4×4px blocks), arch shape (bottom-center cutout), `damageAt()`, `getAliveBlockAABBs()`
- `entities/ufo.ts` — random spawn 20-40s, 100px/s, random direction, 50/100/150/300 pts
- `systems/physics.ts` — `applyVelocity()`, `clampX()`
- `systems/collision.ts` — `bulletVsInvaders`, `bulletVsCannon`, `bulletVsBarriers`, `bulletVsUFO`, `invaderVsBarriers`
- `systems/wave.ts` — `getWaveConfig(wave)` returns baseY, baseSpeed, fireInterval per spec formula

## Architecture Decisions

- **Cleanup pattern**: `start(canvas)` returns a `() => void` cleanup function. The router calls it before switching routes. This prevents event listener leaks and rAF accumulation.
- **Bullets as shared array**: Formation's `updateFormation()` receives the bullets array and pushes invader bullets directly into it. Keeps bullet management in one place in `game.ts`.
- **No class hierarchy**: Plain interfaces + standalone functions. Easier to copy/extend in V2/V3 without inheritance surprises.
- **Renderer is a pure module**: All draw functions take `ctx` as first arg and entity data. `game.ts` orchestrates the render calls. Nova-artist replaces `renderer.ts` entirely in V2.

## Router & Menu

The router in `src/main.ts` uses `/* @vite-ignore */` on the V2/V3 dynamic imports so Vite doesn't try to resolve them at build time. They're wrapped in try/catch — if the module doesn't exist, a "COMING SOON" canvas message is shown.

**To enable V2 button** (nova-artist): In `src/v2/index.ts`, add at the top:
```typescript
window.__V2_READY__ = true;
```
Or call `window.enableVersion?.('v2')` at any point after the page loads.

**To enable V3 button** (nova-polish): Same pattern with `window.__V3_READY__ = true` or `window.enableVersion?.('v3')`.

The menu reads these flags each time `showMenu()` is called, so setting them before navigating back to `#/` is sufficient.

## Version Entry Point

```typescript
// src/v1/index.ts
export function start(canvas: HTMLCanvasElement): () => void
```

Returns a cleanup function. The router stores it and calls it before switching to another route. V2/V3 must follow the same signature.

## Rendering Module

All functions exported from `src/v1/renderer.ts` — nova-artist should rewrite this file entirely in `src/v2/renderer.ts`:

| Function | Description |
|---|---|
| `clearScreen(ctx)` | Fill background #0a0a1a |
| `drawCannon(ctx, cannon, now)` | White trapezoid + barrel; blinks during invulnerability |
| `drawFormation(ctx, formation)` | Grey rectangles per invader type (light/mid/dark grey) |
| `drawBullets(ctx, bullets)` | White (player) / grey (invader) rectangles |
| `drawBarriers(ctx, barriers)` | Green block grid |
| `drawUFO(ctx, ufo)` | Gold rectangle |
| `drawHUD(ctx, state, cannon)` | Score, hi-score, wave, lives |
| `drawPause(ctx)` | Semi-transparent overlay with PAUSED text |
| `drawWaveTransition(ctx, wave)` | Semi-transparent overlay with WAVE N text |

## Entity Types

For nova-artist's reference when adding visual effects:

- **Cannon**: `{ x, fireCooldown, invulTimer, alive }` — center X, Y fixed at 650
- **Invader**: `{ type: 'top'|'middle'|'bottom', row, col, x, y, alive, points }`
- **Formation**: `{ invaders[], vx, fireInterval, fireTimer, baseY }`
- **Bullet**: `{ pos: {x,y}, vel: {x,y}, owner: 'player'|'invader', active, w, h }`
- **Barrier**: `{ x, y, blocks: boolean[] }` — 20×16 flat array, index = row*20+col
- **UFO**: `{ x, vx, active, points, spawnTimer }`
- **GameState**: `{ score, highScore, lives, wave, phase, transitionTimer }`

## How to Run

```bash
npm install
npm run dev    # dev server at localhost:5173
npm run build  # production build to dist/
```

- `#/` → main menu (V1 button enabled, V2/V3 disabled)
- `#/v1` → engine version (playable)
- `#/v2`, `#/v3` → "COMING SOON" until those agents build their versions

## Known Limitations / Notes for V2/V3

- `getAliveBlockAABBs()` in `barrier.ts` is exported but not used by the renderer (renderer iterates blocks directly). V2 can use it for per-block glow effects if desired.
- The `Cannon` type doesn't have a `pos` field — it uses a bare `x` number with Y fixed at 650. V2 may want to add a `pos` field for consistency, but the collision system uses `CANNON_Y` constant directly.
- `invaderVsBarriers` is called every frame for all alive invaders — this is intentional (passive damage as invaders descend through barriers). It's O(invaders × barriers × blocks) but acceptable at this scale.
- Wave transition and game-over timers use raw milliseconds (`rawMs`) not clamped dt, so they're wall-clock accurate even after tab unfocus.
