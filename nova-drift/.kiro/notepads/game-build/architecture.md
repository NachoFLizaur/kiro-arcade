# NOVA DRIFT — Build Architecture

> Orchestration plan by Nova Director. Source of truth: `.kiro/steering/nova-drift/game-spec.md` (immutable).

## Game Summary
Neon Synthwave Asteroids. HTML5 Canvas + TypeScript + Vite, zero runtime deps. 1000×700 canvas, 60fps, delta-time physics. Built in 3 progressive, self-contained versions accessible via URL hash routes.

## Versioned Architecture

| Route | Dir | Agent | Deliverable |
|-------|-----|-------|-------------|
| `#/` | — | nova-engine | Main menu (neon buttons, progressive reveal of V2/V3) |
| `#/v1` | `src/v1/` | nova-engine | Core engine — physics, asteroids, collision, waves, scoring, basic white-on-black render + HUD |
| `#/v2` | `src/v2/` | nova-artist | Copy of V1 + neon glow, particles, screen shake, bullet trails, animated grid, neon HUD |
| `#/v3` | `src/v3/` | nova-polish | Copy of V2 + Web Audio SFX, power-ups, start/game-over screens, high score persistence |

**Key principle:** Each version is self-contained. Agents NEVER modify previous versions. Only `src/menu.ts` is appended to (button reveal) by artist/polish.

## Entities & Systems (V1 — nova-engine)
- **Ship**: rotation 4.0 rad/s, thrust 300 px/s², max 400 px/s, drag pow(0.98, dt*60), radius 12, triangle ~24px. Wrap-around. 3 lives, respawn center, 2s invuln (8Hz blink), extra life per 10k (cap 5).
- **Bullet**: 500 px/s, lifetime 1.5s, cooldown 200ms, radius 3.
- **Asteroid**: Large(r40, 40-80px/s, →2 Med), Medium(r20, 60-120, →2 Small), Small(r10, 80-160, destroyed). Irregular 8-12 vertex polygon ±30%. Rotation -1.5..+1.5 rad/s. Wrap with radius+5 buffer.
- **Systems**: physics (movement/drag/wrap), collision (circle-based), wave (wave N = 4+(N-1)*2 large, speed 1.0+(N-1)*0.05 cap 1.5×, 2s delay + "WAVE N" text, spawn at edges never toward center).
- **Scoring**: small 100, medium 50, large 25, powerup 50.
- **Controls**: ←/A rotate L, →/D rotate R, ↑/W thrust, Space shoot, Enter start/restart, Enter/Esc pause.
- **Files**: main.ts (router), menu.ts, v1/{index,game,renderer,types}.ts, v1/entities/{ship,asteroid,bullet}.ts, v1/systems/{physics,collision,wave}.ts.
- **Each version exports**: `start(canvas: HTMLCanvasElement): void`.
- **Pause menu** (all versions): Enter/Esc toggle, overlay, RESUME + BACK TO MENU.

## Visual FX (V2 — nova-artist)
- Background #0a0a1a + scrolling grid for depth.
- Neon glow via shadowBlur. Palette: cyan #00ffff (ship/shield), magenta #ff00ff (explosions/powerups), electric purple #8b5cf6 (asteroids), hot pink #ff1493 (UI/bullets), white (stars/text).
- Particle system: explosion bursts (fade+shrink), thrust trail (flickering cyan/magenta).
- Screen shake on asteroid destruction. Bullet trails/afterglow.
- Neon-styled HUD. Font: Orbitron / Press Start 2P.
- NEW files: v2/particles.ts, v2/effects.ts. REWRITTEN: v2/renderer.ts.

## Polish (V3 — nova-polish)
- Audio (Web Audio API, procedural, init on first gesture): thruster hum (saw 80Hz), laser (square 880→220Hz), explosion (noise+lowpass sweep, size-scaled), wave clear (arpeggio C5-E5-G5-C6), powerup chime (sine 440→1760), shield break (noise + sine 1200→200). Volume balance per spec.
- Power-ups: 30% on large asteroid destroy, max 3 active, despawn 10s (fade last 2s). Types: Shield (cyan, absorbs 1 hit + 1s invuln), Triple Shot (magenta, 15° spread, 8s), Speed Boost (yellow, accel×1.5 max×1.3, 8s). Pulse/rotate/glow while floating, 30px auto-collect, flash+chime+8 particle burst on collect, HUD active indicator + time bar.
- Screens: Start ("PRESS ENTER TO START" blink 2Hz, high score), Game Over ("GAME OVER" red glow, score, high score + "NEW HIGH SCORE!" flash, restart prompt, 500ms fade, debris). High score via localStorage `nova-drift-highscore`.
- NEW files: v3/audio.ts, v3/screens.ts, v3/entities/powerup.ts.

## Build & QA Order
1. nova-engine → V1 + router + menu → validate #/v1 → **QA Gate 1**
2. nova-artist → V2 (copy v1) → validate #/v2 + #/v1 unchanged → **QA Gate 2** (regression check)
3. nova-polish → V3 (copy v2) → validate #/v3 + #/v1/#/v2 unchanged → **QA Gate 3** (full spec, all tests)

Each QA gate: FAIL → re-delegate to build agent with issues (max 2 retries) → re-run QA. PASS → proceed.

## Final Validation
All routes work (#/, #/v1, #/v2, #/v3), menu shows 3 buttons, versions self-contained & untouched, all tests pass.
