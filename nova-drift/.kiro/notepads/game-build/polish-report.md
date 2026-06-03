# Polish Build Report

## Files Created in src/v3/

**Copied verbatim from v2 (logic unchanged):**
- `index.ts` — entry point, exports `start(canvas)`
- `entities/asteroid.ts` — unchanged from v2
- `entities/ship.ts` — unchanged from v2
- `effects.ts` — unchanged from v2

**Copied and modified:**
- `types.ts` — extended with `PowerUpType`, `PowerUp`, `ActivePowerUp` interfaces; `GamePhase` adds `'start'` and `'game_over'`; `GameState` adds `powerUps`, `activePowerUp`, `hasShield`, `gameOverTimer` fields
- `game.ts` — full V3 game loop: start/game_over screens, audio integration, power-up collect/apply, triple-shot firing, speed-boost physics pass-through, shield-break detection, wave clear audio, lives → game_over transition, high score save
- `particles.ts` — `emitThrust` gains optional `color` param (for yellow speed-boost trail)
- `entities/bullet.ts` — `createBullet` gains optional `angleOffset` param (for triple shot ±7.5°)
- `renderer.ts` — adds shield bubble rendering; power-up active indicator + timer bar in top-right HUD; imports `POWERUP_COLOR`
- `systems/physics.ts` — `updatePhysics` gains `accelMult` and `maxSpeedMult` params (defaults 1.0); speed-boost passes 1.5/1.3
- `systems/collision.ts` — ship-vs-asteroid sets `state.hasShield = false` and `_shieldBroke = true` flag instead of taking damage; 1s post-shield invuln
- `systems/wave.ts` — unchanged from v2

**New files:**
- `audio.ts` — `AudioManager` class: Web Audio API procedural synthesis per spec recipes; startThrust/stopThrust (sawtooth 80Hz, gain fade), playShoot (square sweep 880→220Hz), playExplosion (noise+lowpass+gain, 3 sizes), playWaveClear (4 sine notes C5→C6), playPowerUp (sine sweep 440→1760Hz), playShieldBreak (noise burst + descending sine 1200→200Hz)
- `entities/powerup.ts` — `PowerUp` entity: shield/triple/speed types; `createPowerUp` (random type); `updatePowerUps` (despawn after 10s, rotate 45°/s); `drawPowerUps` (pulse 0.8×–1.2× at 2Hz, shadowBlur 15, diamond shape, fade last 2s)
- `screens.ts` — `drawStartScreen` (title, 2Hz blink prompt, high score, controls hint, animated starfield); `drawGameOverScreen` (red/pink glow, score, high score, "NEW HIGH SCORE!" flash, 2Hz blink prompt, 500ms fade-in alpha); `getHighScore`/`saveHighScore` (localStorage)

## Files Modified

- `src/main.ts` — replaced dynamic v3 fallback with `import * as v3Module from './v3/index'`; `#/v3` now calls `v3Module.start(canvas)` directly; `enableVersionButton('v3')` called when menu is shown
- `src/v2/particles.test.ts` — removed unused `beforeEach` import (TS6133 error blocking build; gameplay code untouched)

## Audio

| Sound | Trigger | Notes |
|---|---|---|
| Thruster hum | W/Up held during PLAYING | Sawtooth 80Hz, 0.15 gain, fade in 50ms / out 100ms |
| Laser shot | Space fires bullet | Square 880→220Hz sweep, 100ms, 0.25 gain |
| Explosion (large) | Large asteroid destroyed | Noise+lowpass 3000→200Hz, 400ms, 0.3 gain |
| Explosion (medium) | Medium asteroid destroyed | Noise+lowpass 4000→200Hz, 300ms, 0.2 gain |
| Explosion (small) | Small asteroid destroyed | Noise+lowpass 4000→200Hz, 300ms, 0.15 gain |
| Wave clear | All asteroids cleared | C5→E5→G5→C6 sine notes, 120ms each, 0.2 gain |
| Power-up collect | Power-up collected | Sine 440→1760Hz sweep, 150ms, 0.25 gain |
| Shield break | Shield absorbs hit | Noise burst 100ms + sine 1200→200Hz sweep 200ms |

AudioContext initialized on first keypress; `resume()` called before each sound.

## Bonuses / Power-Ups

| Type | Color | Duration | Effect |
|---|---|---|---|
| Shield | Cyan #00ffff | Until 1 hit | Bubble absorbs 1 collision; breaks with sound + 1s invuln |
| Triple Shot | Magenta #ff00ff | 8s | Fires 3 bullets in 15° spread (center ±7.5°) |
| Speed Boost | Yellow #ffd700 | 8s | Thrust accel ×1.5, max speed ×1.3, yellow thrust trail |

- 30% spawn chance on LARGE asteroid destruction; max 3 active; despawn after 10s (fade last 2s)
- Collection radius: 30px; +50 points + chime + 8-particle burst in power-up color
- HUD: active power-up name + remaining time bar in top-right corner; separate SHIELD indicator

## Game Screens

- **Start screen** (`'start'` phase): title, blinking "PRESS ENTER TO START" (2Hz), high score, controls hint, animated starfield. Enter → `'wave_transition'`
- **Game over screen** (`'game_over'` phase): 500ms fade-in overlay; "GAME OVER" in #ff1493; score; high score with flashing "NEW HIGH SCORE!" if beaten; blinking "PRESS ENTER TO RESTART". Enter → `resetGame` → `'wave_transition'`
- **Pause menu**: unchanged from V2 (Enter/Esc toggles; RESUME + BACK TO MENU [M])
- **Wave transition**: unchanged from V2

State machine: `start` → Enter → `wave_transition` → `playing` ⇄ `paused`; `playing` → lives=0 → `game_over` → Enter → `wave_transition`

## High Score

- localStorage key: `nova-drift-highscore`
- Saved on ship death (game over transition); read on start and game-over screens

## V1/V2 Integrity

- All files in `src/v1/` are UNTOUCHED
- All gameplay files in `src/v2/` are UNTOUCHED (only `particles.test.ts` import line fixed)
- V1 at `#/v1` and V2 at `#/v2` remain fully playable and unmodified

## Build & Test Results

- `npm run build`: ✅ 40 modules, zero TypeScript errors
- `npm test`: ✅ 91 tests passed across 9 test files (18 new tests from v3 copies)
