# QA Report: V1 (nova-engine)

## Gate Status: PASS ✅

---

## Code Review

### Spec Compliance

| Requirement (from spec) | Status | Evidence |
|------------------------|--------|----------|
| Player speed 300px/s | ✅ | `cannon.ts:4` `CANNON_SPEED = 300` |
| Cannon bounds 20px from edges | ✅ | `cannon.ts:5-6` `BOUNDS_MIN=20, BOUNDS_MAX=980` |
| Cannon Y fixed at 650 | ✅ | `cannon.ts:3` `CANNON_Y = 650` |
| Fire cooldown 300ms | ✅ | `cannon.ts:36` `c.fireCooldown = 300` |
| Max 1 active player bullet | ✅ | `game.ts:88` checks `!bullets.some(b => b.owner === 'player' && b.active)` |
| Invulnerability 2s after respawn | ✅ | `cannon.ts:42` `c.invulTimer = 2000` |
| Invulnerability blink 8Hz | ✅ | `renderer.ts:27` `Math.floor(now / 125) % 2 === 0` (125ms = 8Hz) |
| Player bullet speed 500px/s up | ✅ | `bullet.ts:14` `vel: { x: 0, y: -500 }` |
| Invader bullet speed 250px/s down | ✅ | `bullet.ts:18` `vel: { x: 0, y: 250 }` |
| 5×11 = 55 invaders | ✅ | `formation.ts:8-9` `COLS=11, ROWS=5` |
| H-spacing 50px, V-spacing 45px | ✅ | `formation.ts:10-11` |
| Top row at y=80 (wave 1) | ✅ | `formation.ts:24` `Math.min(80 + (wave-1)*20, 200)` |
| Top row points 30 | ✅ | `invader.ts:22` |
| Middle row points 20 | ✅ | `invader.ts:23` |
| Bottom row points 10 | ✅ | `invader.ts:24` |
| March speed 40px/s base | ✅ | `formation.ts:14` `BASE_SPEED = 40` |
| +5% speed per kill (compounding) | ✅ | `formation.ts:14-15` `SPEED_INCREASE = 0.05` |
| Drop 20px on edge | ✅ | `formation.ts:12` `DROP_DIST = 20` |
| Edge margin 20px | ✅ | `formation.ts:11` `EDGE_MARGIN = 20` |
| Max 3 invader bullets | ✅ | `formation.ts:57` checks `< 3` |
| Invader fire rate 1.5s base | ✅ | `wave.ts:5` `1500 - (wave-1)*100` |
| 4 barriers at y=560 | ✅ | `barrier.ts:5,7` `BARRIER_Y=560` |
| Barrier 20×16 blocks, 4×4px | ✅ | `barrier.ts:1-4` |
| Arch shape (bottom-center cutout) | ✅ | `barrier.ts:22-30` rows 11-15, cols 6-13 |
| UFO speed 100px/s | ✅ | `ufo.ts:4` `UFO_SPEED = 100` |
| UFO spawn 20-40s | ✅ | `ufo.ts:28` `(20 + Math.random() * 20) * 1000` |
| UFO points 50/100/150/300 | ✅ | `ufo.ts:5` `POINT_VALUES = [50, 100, 150, 300]` |
| UFO at y=35 | ✅ | `ufo.ts:3` `UFO_Y = 35` |
| Wave baseY = 80+(N-1)*20, cap 200 | ✅ | `wave.ts:4` |
| Wave speed = 40×1.1^(N-1) | ✅ | `wave.ts:5` |
| Wave fireInterval = max(500, 1500-(N-1)×100) | ✅ | `wave.ts:6` |
| 3 starting lives | ✅ | `game.ts:17` (makeInitialState) |
| Extra life every 5000 pts, max 5 | ✅ | `game.ts:20,22` `MAX_LIVES=5, EXTRA_LIFE_SCORE=5000` |
| Game over when invaders reach y≥630 | ✅ | `formation.ts:80` `i.y + INVADER_H/2 >= 630` |
| High score via localStorage | ✅ | `game.ts:18` key `neon-battalion-highscore` |
| Delta-time physics | ✅ | All `update*` functions take `dt` parameter |
| dt clamped to 1/30s | ✅ | `game.ts:loop` `Math.min((now-lastTime)/1000, 1/30)` |
| Pause on Enter/Escape | ✅ | `game.ts:onKeyDown` |
| Back to menu on Backspace | ✅ | `game.ts` (Backspace → `location.hash = '#/'`) |
| Wave transition 2s delay | ✅ | `game.ts:21` `WAVE_TRANSITION_DELAY = 2000` |
| Barriers regenerate each wave | ✅ | `game.ts:initWave` calls `createBarriers()` |
| Renderer separated from game logic | ✅ | `renderer.ts` is pure draw functions, no state |

### Code Quality

- [x] Modular file structure — entities/, systems/, renderer.ts cleanly separated
- [x] TypeScript types used properly — strict mode, interfaces for all entities
- [x] Renderer separated — all draw functions in `renderer.ts`, take `ctx` + data only
- [x] No scope creep — V1 has no audio, no particles, no neon effects (correct)
- [x] No obvious performance issues — O(invaders×barriers×blocks) is acceptable at this scale

### Issues Found

| Severity | File | Description |
|----------|------|-------------|
| MINOR | `game.ts:88` | `keys.space` check fires every frame; combined with `tryFire` cooldown this is fine, but holding space fires at max rate rather than requiring re-press. Spec says "shoot" on Space — ambiguous, classic Space Invaders allows hold-to-fire. Acceptable. |
| MINOR | `game.ts:GAME_OVER` | V1 auto-restarts after 2s game-over delay (no game-over screen). Spec says V1/V2 auto-restart — this is correct per spec. |
| MINOR | `collision.ts:bulletVsBarriers` | Uses `damageAt` with `b.w` (3px) as radius. This means a 3px radius circle check, not a strict AABB. Functionally correct and consistent. |
| INFO | `systems/physics.ts` | `applyVelocity` and `clampX` are exported but not used by game.ts (cannon and bullets have their own update functions). Dead code, but harmless — V2 may use them. |
| INFO | `renderer.ts` | Uses hardcoded `totalCols = 20` in `drawBarriers` instead of importing `COLS` from barrier.ts. Fragile if barrier dimensions change, but correct for V1. |
| INFO | `game.ts:loop` | `void now;` on line 113 suppresses unused variable warning for `now` passed to `update`. Slightly awkward but harmless. |

---

## Test Results

### Test Suite
**Command**: `npm test`
**Result**: **78 passed, 0 failed, 78 total** ✅

```
 RUN  v1.6.1

 ✓ tests/v1/cannon.test.ts  (13 tests) 2ms
 ✓ tests/v1/wave.test.ts  (7 tests) 2ms
 ✓ tests/v1/scoring.test.ts  (6 tests) 2ms
 ✓ tests/v1/bullet.test.ts  (9 tests) 1ms
 ✓ tests/v1/formation.test.ts  (20 tests) 3ms
 ✓ tests/v1/barrier.test.ts  (9 tests) 4ms
 ✓ tests/v1/collision.test.ts  (14 tests) 2ms

 Test Files  7 passed (7)
      Tests  78 passed (78)
   Start at  22:47:11
   Duration  377ms
```

### Tests Written

| Test File | Tests | Status |
|-----------|-------|--------|
| `tests/v1/wave.test.ts` | 7 | ✅ |
| `tests/v1/cannon.test.ts` | 13 | ✅ |
| `tests/v1/bullet.test.ts` | 9 | ✅ |
| `tests/v1/formation.test.ts` | 20 | ✅ |
| `tests/v1/barrier.test.ts` | 9 | ✅ |
| `tests/v1/collision.test.ts` | 14 | ✅ |
| `tests/v1/scoring.test.ts` | 6 | ✅ |

### Build Check
**Command**: `npm run build`
**Result**: ✅ Clean — `tsc` + Vite build succeeded, 17 modules transformed, no errors.

---

## Spec Compliance Checklist

- [x] Player cannon: movement, bounds, shooting, cooldown, invulnerability
- [x] Invader grid: 5×11, correct spacing, correct starting Y per wave
- [x] Invader march: right→drop→left→drop, edge detection, drop distance
- [x] Invader speed scaling: +5% compounding per kill
- [x] Invader shooting: random bottom-row, max 3 bullets, fire rate per wave
- [x] Collision: bullet↔invader, bullet↔cannon, bullet↔barrier, bullet↔UFO, invader↔barrier
- [x] Barriers: 4 barriers, arch shape, block destruction, y=560
- [x] UFO: spawn interval, speed, direction, point values
- [x] Wave system: baseY formula, speed formula, fire rate formula, all capped correctly
- [x] Scoring: row-based points, UFO points, high score persistence
- [x] Lives: 3 starting, extra life at 5000pts, max 5, game over at 0
- [x] Game over: invaders reaching y≥630 OR lives=0
- [x] Delta-time physics: all movement uses dt, clamped to 1/30s
- [x] Pause: Enter/Escape toggles, Backspace returns to menu
- [x] Renderer separation: pure draw functions, no game logic in renderer.ts

---

## Verdict

**PASS** ✅

No BLOCKER or MAJOR issues found. All 78 tests pass. Build is clean. The implementation is faithful to the spec across all core mechanics: physics, collision, formation march, wave scaling, scoring, and lives. The codebase is well-structured for the V2 handoff — `renderer.ts` is cleanly separated and ready to be replaced by nova-artist.
