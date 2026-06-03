# Artist Build Report

## Files Created in src/v2/

- `index.ts` — entry point, exports `start(canvas)`
- `types.ts` — copied verbatim from v1
- `game.ts` — copied from v1, wired in particle emission + screen shake
- `renderer.ts` — REWRITTEN: neon glow via shadowBlur, animated grid background, styled HUD
- `particles.ts` — NEW: particle system (explosions + thrust trail, max 200 particles)
- `effects.ts` — NEW: screen shake system
- `entities/ship.ts` — copied verbatim from v1
- `entities/asteroid.ts` — copied verbatim from v1
- `entities/bullet.ts` — copied verbatim from v1
- `systems/physics.ts` — copied verbatim from v1
- `systems/collision.ts` — copied verbatim from v1
- `systems/wave.ts` — copied verbatim from v1

## Files Modified

- `src/main.ts` — added static `import * as v2Module from './v2/index'`; `#/v2` route now calls `v2Module.start(canvas)` directly; calls `enableVersionButton('v2')` when menu is shown
- `src/menu.ts` — NOT modified (V2 button reveal done entirely via `enableVersionButton('v2')` in main.ts)

## Visual Effects Added

- **Animated background grid**: purple (#8b5cf6 at 12% opacity) grid lines scrolling at 20px/s, 60px cell size. Updates each frame via module-level `gridOffset`.
- **Neon glow on all entities**: `ctx.shadowBlur` applied — cyan (15) on ship, purple (12) on asteroids, hot pink (14) on bullets.
- **Particle explosions**: On asteroid destruction, `emitExplosion()` fires 6–16 particles in magenta/purple/hot-pink/white, fading by alpha and shrinking by life ratio.
- **Thrust trail**: While thrusting, one cyan or magenta particle per frame emitted behind the ship, lifetime 0.15–0.25s.
- **Bullet afterglow**: Each bullet renders a faint trailing ring one frame behind using `vel × 0.016` offset.
- **Screen shake**: On asteroid destruction, `triggerShake()` called with magnitude 2–8px and 0.25s duration based on size. Applied as `ctx.translate` offset each render frame.
- **Neon HUD**: Score/wave labels in hot pink (#ff1493), values in white/cyan, lives as cyan glowing ship icons.

## Color Palette Applied

| Color | Hex | Used For |
|---|---|---|
| Cyan | `#00ffff` | Ship body glow, thrust particles (60%), life icons, resume text, wave transition text |
| Magenta | `#ff00ff` | Thrust particles (40%), explosion particles |
| Electric purple | `#8b5cf6` | Asteroids, grid lines, menu subtitle |
| Hot pink | `#ff1493` | Bullets, HUD labels, back-to-menu text, explosion particles |
| White | `#ffffff` | Score/wave values, explosion particles |

## Performance Notes

- Hard cap: `MAX_PARTICLES = 200` in `particles.ts`; `emitExplosion` / `emitThrust` skip if at cap
- Object pool (`pool[]`) recycles `Particle` objects to reduce GC pressure
- Grid draws ~35 lines per frame (constant, no particle overhead)

## Font/Typography

- Font: `Orbitron` — already loaded via `<link>` in `index.html` (no changes needed)
- HUD uses `14px` for labels, `18px` for values; wave transition uses `36px bold`

## V1 Integrity

- All files in `src/v1/` are UNTOUCHED
- V1 gameplay, physics, collision, scoring, and wave logic are reproduced verbatim in `src/v2/`
- Only `src/v2/renderer.ts`, `src/v2/particles.ts`, `src/v2/effects.ts`, and the game-loop wiring in `src/v2/game.ts` differ from V1

## Build & Test Results

- `npm run build`: ✅ 26 modules, zero TypeScript errors
- `npm test`: ✅ 55 passed, 0 failed (all V1 tests unchanged)
