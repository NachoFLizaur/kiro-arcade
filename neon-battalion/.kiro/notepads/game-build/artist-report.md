# Artist Build Report

## Files Created in src/v2/

- `src/v2/particles.ts` — flat-array particle system (pool capped at 500)
- `src/v2/effects.ts` — screen shake state + CRT scan-line helper
- `src/v2/renderer.ts` — fully rewritten neon renderer

## Files Modified (copied from v1, then changed)

- `src/v2/index.ts` — sets `window.__V2_READY__ = true` before exporting `start()`
- `src/v2/game.ts` — added particle/effects imports and event hooks; gameplay logic identical to V1
- `src/v2/renderer.ts` — complete rewrite (see below)

All entity files (`cannon.ts`, `invader.ts`, `formation.ts`, `bullet.ts`, `barrier.ts`, `ufo.ts`) and system files (`collision.ts`, `physics.ts`, `wave.ts`) are **unmodified copies** of V1.

`src/menu.ts` — **not modified**; `window.__V2_READY__ = true` set in `src/v2/index.ts` is sufficient (menu reads the flag on `showMenu()`).

## Visual Effects Added

- **Neon glow** — every entity uses `ctx.shadowBlur` + `ctx.shadowColor` matching its spec color. State is saved/restored per draw call to avoid bleed.
- **CRT scan lines** — semi-transparent horizontal lines every 3px at 0.03 alpha, scrolling at 30px/s via `fx.scanOffset`.
- **Star field** — 80 static stars (random size 0.5–2px, alpha 0.2–0.7) drawn on background.
- **Invader breathing** — 1Hz sine wave, ±5% scale, per-invader phase offset (`idx * 0.3` radians) so the formation ripples rather than pulsing in unison. Implemented in renderer using `elapsed` seconds passed from game loop.
- **Particle explosions** — invader death: 10–15 particles in row color, 600ms fade. Player death: 20–30 cyan particles, 800ms. UFO death: 15 gold particles, 700ms.
- **Cannon trail** — single small cyan particle emitted each frame the cannon moves.
- **Bullet trails** — one particle per active bullet per frame: hot pink for player bullets, magenta for invader bullets, 100ms lifetime.
- **Screen shake** — 8px intensity on player death/game over, decays linearly over 300ms via `ctx.translate` before world render.
- **Barrier dimming** — barrier color scales from full `#39ff14` to near-black as blocks are destroyed (ratio of alive blocks).

## Color Palette Applied

| Entity | Color |
|---|---|
| Player cannon | `#00ffff` (cyan) |
| Player bullets | `#ff1493` (hot pink) |
| Top-row invaders (row 0) | `#00ffff` (cyan) |
| Middle-row invaders (rows 1–2) | `#ff00ff` (magenta) |
| Bottom-row invaders (rows 3–4) | `#8b5cf6` (electric purple) |
| Invader bullets | `#ff00ff` (magenta) |
| Barriers | `#39ff14` (neon green), dims with damage |
| UFO | `#ffd700` (gold) |
| Stars | `#ffffff` (white, low alpha) |
| Score HUD | `#00ffff` |
| Hi-score HUD | `#ff1493` |
| Wave HUD | `#ffffff` |
| Lives icons | `#00ffff` |
| PAUSED title | `#00ffff` |

## Performance Notes

- Particle pool hard-capped at 500 (`if (pool.length >= 500) return`).
- `shadowBlur` is set once per entity type per draw call, not per block — barrier blocks share one `glow()` call.
- Stars are generated once at module load (no per-frame allocation).
- Scan lines use a single loop with `fillRect(0, y, 1000, 1)` — no path operations.

## Font / Typography

"Press Start 2P" is already loaded in `index.html` (engine scaffolded it). No changes to `index.html` needed.

## V1 Integrity

`src/v1/` was **not modified**. The copy was made with `cp -r src/v1 src/v2` and only `index.ts`, `game.ts`, and `renderer.ts` were overwritten in `src/v2/`.

## Hooks for V3 (nova-polish)

- **Audio**: `game.ts` has clear event points — invader kill, UFO kill, cannon hit, wave clear — all currently fire only particles. nova-polish can import `AudioManager` and call it at the same sites.
- **Power-up rendering**: `renderer.ts` exports individual draw functions. nova-polish can add `drawPowerUp(ctx, powerup)` following the same `glow()` pattern.
- **UFO warble visual**: `drawUFO()` in `renderer.ts` — nova-polish can add a pulsing ring around the UFO while it's active.
- **Start/game-over screens**: `game.ts` `startGameOver()` sets `state.phase = 'GAME_OVER'` — nova-polish can intercept this phase to show a full screen instead of the inline overlay.
- **Particle system**: `particles.ts` exports `emitInvaderExplosion`, `emitPlayerDeath`, `emitUFOExplosion` — nova-polish can add `emitPowerUpCollect(x, y, color)` following the same pattern.
- **Effects**: `effects.ts` `startShake()` is the only effect hook needed for V3 (already present).
