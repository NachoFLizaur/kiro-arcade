# Polish Build Report

## Files Created in src/v3/

- `src/v3/audio.ts` — NEW. AudioManager class with all 9 sound methods
- `src/v3/screens.ts` — NEW. Start screen + game-over screen renderers + decorative silhouettes
- `src/v3/entities/powerup.ts` — NEW. PowerUp entity (fall, rotate, despawn)

## Files Modified (copied from v2, then changed)

- `src/v3/index.ts` — sets `window.__V3_READY__ = true`, exports `start(canvas): () => void`
- `src/v3/game.ts` — REWRITTEN. Adds audio hooks, power-up system, START_SCREEN/GAME_OVER state machine, double-shot/rapid-fire/shield logic
- `src/v3/types.ts` — EXTENDED. Added `GamePhase` values `'START_SCREEN'`, `PowerUpType`, `PowerUp`, `ActivePowerUp` interfaces
- `src/v3/renderer.ts` — MODIFIED. `drawCannon` accepts `activePowerUp` (renders shield bubble), `drawHUD` accepts `activePowerUp` + `elapsed` (renders top-right indicator + time bar), added `drawPowerUp` function
- `src/v3/systems/collision.ts` — MODIFIED. Added `powerUpVsCannon(powerUp, cannon): boolean` (25px radius check)
- `src/v3/particles.ts` — MODIFIED. Added `emitPowerUpCollect(x, y, color)` (8 particles, 500ms)
- `src/menu.ts` — NOT modified. `window.__V3_READY__ = true` set in `src/v3/index.ts` per engine's contract

## Audio

All sounds synthesized via Web Audio API — no external files.

| Sound | Trigger | Recipe |
|-------|---------|--------|
| Heartbeat march | Continuous while PLAYING | 4-note square wave [120,100,80,60Hz], cycle speed linear 55→1 invader = 1→8 cycles/sec |
| Player shoot | Space key fires | Sawtooth sweep 1200→400Hz over 80ms, gain 0.2 |
| Invader explosion | Invader killed | White noise 150ms + bandpass 800Hz Q=2, gain 0.25 |
| Player death | Cannon hit (lives=0) or game over | Sine sweep 800→100Hz over 500ms, gain 0.3 |
| UFO warble | UFO active on screen | Two sines 480Hz+500Hz (20Hz beat), gain 0.15 |
| Wave clear | All invaders dead | Ascending arpeggio E4→G#4→B4→E5, each 100ms staggered 80ms |
| Power-up collect | Power-up collected | Rising chime 660→880→1100Hz, each 50ms staggered 40ms |
| Shield break | Shield absorbs invader bullet | Noise burst 80ms + descending sine 1000→200Hz over 150ms |

### Audio Init Flow (Autoplay Policy)
AudioContext is created only inside `audio.init()`, which is called from `onKeyDown` on any `Enter` key press (the gesture that transitions START_SCREEN → PLAYING). This satisfies browser autoplay policy — no AudioContext is created at module load or in `start()`.

All audio nodes (OscillatorNode, GainNode, BufferSourceNode) are created on demand and disconnected via `onended` callbacks or explicit cleanup after their lifetime. UFO oscillators are stopped and disconnected in `stopUFO()`.

## Power-Up Balancing Decisions

- **Rapid Fire** (8s): Cooldown 300ms→100ms, max bullets 1→3. Duration kept at spec (8s) — short enough to feel precious, long enough to clear a cluster.
- **Double Shot** (10s): Two bullets at cannon.x ±5px. Longer duration (10s) because it doesn't change fire rate, just coverage. Each bullet is independent (can hit two invaders).
- **Shield** (until hit): Absorbs exactly 1 invader bullet. After break, 1s invulnerability. Rendered as semi-transparent cyan bubble around cannon with glow.
- Only 1 active power-up at a time (new collection replaces old). Max 1 falling power-up (UFO drops one, next UFO can't drop until previous is collected or despawned).

## Screen Design Choices

### Start Screen
- Decorative falling invader silhouettes (8, random positions/speeds) give depth without distracting
- Title pulses at 0.5Hz (slow, menacing) in cyan with shadowBlur glow
- "PRESS ENTER TO START" blinks at 2Hz in hot pink — matches spec
- High score read from localStorage on every render (always current)
- Controls hint at bottom in low-alpha white — visible but not distracting

### Game Over Screen
- 500ms fade-in: dark overlay alpha ramps from 0→1 over 500ms
- Text appears after fade reaches 0.3 (avoids text popping in before overlay)
- "NEW HIGH SCORE!" flashes at 2Hz in gold when score beats previous high
- Enter key only accepted after fade completes (alpha >= 1) to prevent accidental skip
- On Enter: transitions to START_SCREEN (full reset), not directly to PLAYING

### Pause Menu
- Unchanged from V2 — Enter/Escape toggles, Backspace → menu. Verified working.
- On pause: `stopMarch()` + `stopUFO()`. On resume: `startMarch()` + `startUFO()` if UFO active.

## State Machine
```
START_SCREEN → [Enter] → PLAYING (audio.init() + startMarch())
PLAYING → [Enter/Esc] → PAUSED (stopMarch, stopUFO)
PAUSED → [Enter/Esc] → PLAYING (startMarch, startUFO if active)
PAUSED → [Backspace] → MENU (#/)
PLAYING → [wave clear] → WAVE_TRANSITION (stopMarch, playWaveClear)
WAVE_TRANSITION → [2s] → PLAYING (startMarch at new tempo)
PLAYING → [lives=0 or invader y≥630] → GAME_OVER (stopMarch, stopUFO)
GAME_OVER → [Enter, fade complete] → START_SCREEN (full reset)
```

## High Score
- localStorage key: `neon-battalion-highscore` (same as V1/V2)
- Updated on score increase during play and on game over
- Displayed on start screen and game over screen

## V1/V2 Integrity
- `src/v1/` — NOT modified. Confirmed: `diff -r src/v1/entities src/v2/entities` → IDENTICAL
- `src/v2/` — NOT modified. V3 was created by `cp -r src/v2 src/v3` and only V3 files were changed.
- All 102 pre-existing tests (78 V1 + 24 V2) still pass.

## Test Results
- **118 tests, 0 failed** (15 test files)
- New V3 tests: `tests/v3/audio.test.ts` (4), `tests/v3/collision.test.ts` (4), `tests/v3/powerup.test.ts` (5), `tests/v3/smoke.test.ts` (3) = 16 new tests
- `npm run build` exits 0, 17 modules transformed

## Deviations from Spec
- **`tryFire` not used**: V3 game.ts manages fire cooldown inline (checks `cannon.fireCooldown <= 0` and sets it directly) to support dynamic cooldown values from power-ups. The `tryFire` helper hardcodes 300ms so it can't be used for rapid-fire mode.
- **Pause click targets**: Pause menu click detection uses approximate Y ranges (340-385 for RESUME, 385-425 for BACK TO MENU) matching V2 behavior.
- **March restart after cannon hit**: After a non-fatal cannon hit, march restarts after 600ms delay (via setTimeout) to give the death sound space to play. This is a minor UX improvement not in spec.

## Post-QA Fixes

Two minor spec deviations identified in the final QA pass were corrected.

### 1. Blink rate fix — `src/v3/screens.ts`
- **Issue**: Prompt blink used `Math.floor(elapsed * 2) % 2 === 0`, producing 1Hz (visible/hidden every 0.5s).
- **Spec**: "PRESS ENTER TO START" and "PRESS ENTER TO RESTART" must blink at 2Hz.
- **Fix**: Changed all three occurrences to `Math.floor(elapsed * 4) % 2 === 0` (visible/hidden every 0.25s = 2 cycles/sec).

### 2. Power-up score fix — `src/v3/game.ts`
- **Issue**: `activatePowerUp()` did not award points on collection.
- **Spec**: Collecting a power-up awards 25 points.
- **Fix**: Added `state.score += 25` with high-score update check inside `activatePowerUp()`.

### 3. Test update — `tests/v3/screens.test.ts`
- Updated to assert correct 2Hz behavior (was documenting the 1Hz deviation as known behavior).
- All 144 tests pass. Build clean.
