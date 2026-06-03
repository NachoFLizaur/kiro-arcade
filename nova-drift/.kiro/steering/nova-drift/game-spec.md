# NOVA DRIFT — Game Specification

> This is the shared game specification read by all agents. It is **immutable** — do not modify this file.

## Game Concept

**NOVA DRIFT** — Neon Synthwave Asteroids. A modern visual take on the 1979 classic. The game should feel retro in mechanics but futuristic in aesthetics. Think: Tron meets Geometry Wars meets the original Asteroids.

## Tech Stack

| Component | Choice | Rationale |
|---|---|---|
| Rendering | HTML5 Canvas | Universal, no dependencies, runs in any browser |
| Language | TypeScript | Type safety, good for demo (shows real engineering) |
| Build tool | Vite | Fast dev server, instant HMR, minimal config |
| Dependencies | None (runtime) | Keeps the demo clean — no framework debates |

## Visual Style

- **Background**: Deep dark (#0a0a1a) with subtle animated grid lines that scroll slowly to create depth
- **Objects**: All game entities rendered as glowing neon shapes with bloom/glow effects (Canvas `shadowBlur`)
- **Color palette**:
  - Cyan `#00ffff` — player ship, shields
  - Magenta `#ff00ff` — explosions, power-ups
  - Electric purple `#8b5cf6` — asteroids
  - Hot pink `#ff1493` — UI accents, bullets
  - White `#ffffff` — stars, text highlights
- **Effects**:
  - Particle explosions when asteroids split (neon-colored particles that fade and shrink)
  - Ship thrust trail (flickering cyan/magenta particles behind the ship)
  - Screen shake on asteroid destruction
  - Bullet trails with short-lived afterglow
- **Typography**: Retro-futuristic font — "Press Start 2P" or "Orbitron" from Google Fonts
- **Overall feel**: Dark, glowing, alive — the screen should never feel static

## Gameplay Features

Each layer maps to a specialist agent's responsibility:

| Layer | Features | Agent |
|---|---|---|
| **1. Core Physics** | Ship rotation, thrust with momentum/inertia, wrap-around screen edges, projectile shooting with cooldown | nova-engine |
| **2. Asteroids** | Large → Medium → Small splitting mechanic, random spawn at screen edges, wave system (wave 1 = 4 asteroids, +2 per wave), collision detection | nova-engine |
| **3. Visual FX** | Neon glow rendering (shadowBlur), particle system for explosions and thrust, screen shake, bullet trails, animated background grid | nova-artist |
| **4. UI/HUD** | Score display (top-left), lives counter (ship icons), wave indicator, pause menu with resume and back-to-menu options, start screen with "NOVA DRIFT" title, game over screen with score + restart prompt | nova-artist (HUD styling) + nova-polish (screens) |
| **5. Audio** | Synth-style SFX via Web Audio API — thruster hum (low-freq oscillator), laser shot (high-freq sweep), explosion (noise burst + decay), wave clear (ascending arpeggio) | nova-polish |
| **6. Polish** | Power-ups: shield bubble (cyan), triple-shot (magenta), speed boost (yellow). Spawn on large asteroid destruction. Pulse/glow animation. Auto-collect on proximity. High score persistence via localStorage | nova-polish |

## Controls

| Input | Action |
|---|---|
| `←` / `A` | Rotate left |
| `→` / `D` | Rotate right |
| `↑` / `W` | Thrust forward |
| `Space` | Shoot |
| `Enter` | Start game / Restart after game over |
| `Enter` / `Escape` | Pause / Resume game |

## Physics Parameters

All values assume a 1000×700px canvas at 60fps. All physics use delta-time for frame-rate independence.

### Ship
| Parameter | Value |
|-----------|-------|
| Rotation speed | 4.0 rad/s |
| Thrust acceleration | 300 px/s² |
| Max speed | 400 px/s |
| Drag coefficient | 0.98 per frame (at 60fps) → use `Math.pow(0.98, dt * 60)` |
| Ship radius (collision) | 12 px |
| Ship visual size | ~24px (triangle) |

### Bullets
| Parameter | Value |
|-----------|-------|
| Speed | 500 px/s |
| Lifetime | 1.5 seconds |
| Fire cooldown | 200ms (5 shots/sec max) |
| Bullet radius | 3 px |

### Asteroids
| Size | Radius | Speed Range | Splits Into |
|------|--------|-------------|-------------|
| Large | 40 px | 40–80 px/s | 2 Medium |
| Medium | 20 px | 60–120 px/s | 2 Small |
| Small | 10 px | 80–160 px/s | Nothing (destroyed) |

- **Rotation**: Each asteroid has a random rotation speed between -1.5 and +1.5 rad/s
- **Shape**: Irregular polygon (8-12 vertices with random radius variation ±30% from base)
- **Screen wrapping**: Same as ship — wrap at all 4 edges with a small buffer (radius + 5px)

### Canvas
| Parameter | Value |
|-----------|-------|
| Width | 1000 px |
| Height | 700 px |
| Background color | #0a0a1a |

## Scoring & Difficulty

### Scoring
| Event | Points |
|-------|--------|
| Destroy small asteroid | 100 |
| Destroy medium asteroid | 50 |
| Destroy large asteroid | 25 |
| Collect power-up | 50 |

### Lives & Respawn
- **Starting lives**: 3
- **On death**: Ship respawns at screen center
- **Invulnerability**: 2 seconds after respawn (ship blinks at 8Hz to indicate)
- **Extra life**: Every 10,000 points (max 5 lives)

### Wave System
| Wave | Large Asteroids | Speed Multiplier |
|------|----------------|-----------------|
| 1 | 4 | 1.0× |
| 2 | 6 | 1.05× |
| 3 | 8 | 1.1× |
| N | 4 + (N-1) × 2 | 1.0 + (N-1) × 0.05 (cap at 1.5×) |

- **Delay between waves**: 2 seconds (brief "WAVE N" text display)
- **Asteroid spawn**: Always at screen edges, with random velocity direction (but never directly toward center for fairness)

### High Score
- Persisted via `localStorage` key: `nova-drift-highscore`
- Displayed on game-over screen and start screen

## Audio Design

All sounds are procedurally generated via Web Audio API — **no external audio files**.

> The AudioContext must be initialized on the first user interaction (keypress/click) to comply with browser autoplay policies.

### Sound Recipes

| Sound | Trigger | Synthesis |
|-------|---------|-----------|
| **Thruster hum** | While thrust key is held | `OscillatorNode`: sawtooth wave at 80Hz. `GainNode`: fade in over 50ms on key press, fade out over 100ms on release. Continuous loop while active. |
| **Laser shot** | On fire (Space key) | `OscillatorNode`: square wave, frequency sweep 880Hz → 220Hz over 100ms. `GainNode`: sharp attack (0ms), decay to 0 over 100ms. One-shot. |
| **Explosion** | On asteroid/ship destruction | `AudioBufferSourceNode`: white noise buffer (fill with `Math.random() * 2 - 1`). `BiquadFilterNode`: lowpass, frequency sweep 4000Hz → 200Hz over 300ms. `GainNode`: sharp attack, decay over 300ms. Larger asteroids = longer decay (400ms) + lower starting frequency (3000Hz). |
| **Wave clear** | On all asteroids destroyed | 4 × `OscillatorNode` (sine wave) in sequence: C5 (523Hz) → E5 (659Hz) → G5 (784Hz) → C6 (1047Hz). Each note 120ms duration, staggered by 100ms. Gentle gain envelope. |
| **Power-up collect** | On power-up collection | `OscillatorNode`: sine wave, quick ascending sweep 440Hz → 1760Hz over 150ms. `GainNode`: bright attack, gentle decay. |
| **Shield break** | On shield absorbing a hit | White noise burst (100ms) + descending sine sweep 1200Hz → 200Hz over 200ms. |

### Audio Architecture
```typescript
// src/v3/audio.ts
export class AudioManager {
  private ctx: AudioContext;
  
  init(): void              // Create AudioContext (call on first user gesture)
  startThrust(): void       // Begin thruster loop
  stopThrust(): void        // Fade out thruster
  playShoot(): void         // One-shot laser
  playExplosion(size: 'large' | 'medium' | 'small'): void
  playWaveClear(): void     // Ascending arpeggio
  playPowerUp(): void       // Collection chime
  playShieldBreak(): void   // Shield destruction
}
```

### Volume Balance
- Thruster: 0.15 gain (subtle background)
- Laser: 0.25 gain
- Explosion: 0.3 gain (largest), 0.2 gain (medium), 0.15 gain (small)
- Wave clear: 0.2 gain
- Power-up: 0.25 gain

## Power-Up System

### Spawning
- **Spawn chance**: 30% when a LARGE asteroid is destroyed
- **Spawn location**: Position of the destroyed asteroid
- **Type selection**: Random equal probability (1/3 each)
- **Max active power-ups on screen**: 3
- **Despawn**: After 10 seconds if not collected (fade out over last 2 seconds)

### Collection
- **Collection radius**: 30px from ship center
- **On collect**: Bright flash effect + chime sound + particle burst (8 particles in power-up's color)
- **Active indicator**: Small icon in top-right HUD corner showing active power-up + remaining time bar

### Power-Up Types

| Type | Color | Icon | Effect | Duration |
|------|-------|------|--------|----------|
| **Shield** | Cyan (#00ffff) | Circle/bubble | Semi-transparent bubble around ship. Absorbs exactly 1 hit, then breaks with effect + sound. Ship gains 1s invulnerability after shield breaks. | Until hit |
| **Triple Shot** | Magenta (#ff00ff) | 3 dots | Fires 3 bullets in a 15° spread (center + ±7.5°). Replaces normal single shot. | 8 seconds |
| **Speed Boost** | Yellow (#ffd700) | Arrow/lightning | Thrust acceleration × 1.5, max speed × 1.3. Ship thrust trail becomes yellow. | 8 seconds |

### Visual (while floating)
- Pulsing size animation: oscillate between 0.8× and 1.2× base size (sine wave, 2Hz)
- Glow effect matching power-up color (shadowBlur 15)
- Gentle rotation: 45°/second

## Screens & Menus

### Main Menu (`src/menu.ts` — created by nova-engine)
- **Background**: Solid #0a0a1a with subtle animated starfield (reuse from game if available, else simple dots)
- **Title**: "NOVA DRIFT" in large retro font ("Press Start 2P" or "Orbitron"), centered, with cyan (#00ffff) glow effect pulsing slowly
- **Version buttons**: Vertically stacked, centered
  - "V1 — ENGINE" (always visible)
  - "V2 — NEON" (visible after nova-artist completes)
  - "V3 — COMPLETE" (visible after nova-polish completes)
- **Button style**: Dark background (#1a1a2e), border in cyan (#00ffff) with glow, hover effect (brighter glow + slight scale). Text in white.
- **Subtitle**: Small text below title: "A Neon Synthwave Asteroids Experience"
- **Back navigation**: Each game version should have a way to return to menu (via the pause menu)

### Start Screen (V3 only — `src/v3/screens.ts`)
- **Title**: "NOVA DRIFT" large, glowing, centered
- **Prompt**: "PRESS ENTER TO START" blinking at 2Hz below title
- **High score**: "HIGH SCORE: {score}" displayed below prompt (from localStorage)
- **Background**: Animated starfield + grid (reuse game background)
- **Controls hint**: Small text at bottom: "WASD / Arrows: Move • Space: Shoot • Enter: Pause"

### Pause Menu (ALL versions)
- **Trigger**: Press `Enter` during gameplay (or `Escape`)
- **Overlay**: Semi-transparent dark overlay (#0a0a1a at 0.7 alpha) over the frozen game
- **Title**: "PAUSED" centered, glowing
- **Options** (as styled buttons or text prompts):
  - "RESUME" — continue gameplay (also triggered by pressing Enter/Escape again)
  - "BACK TO MENU" — returns to main menu (`#/`)
- **Game state**: Game loop pauses (stop updating physics/entities), rendering stays frozen
- **Key binding**: Enter or Escape toggles pause

### Game Over Screen (V3 only — `src/v3/screens.ts`)
- **Title**: "GAME OVER" large, with red/pink (#ff1493) glow
- **Score**: "SCORE: {score}" large text below
- **High score**: "HIGH SCORE: {score}" below, with "NEW HIGH SCORE!" flashing if beaten
- **Prompt**: "PRESS ENTER TO RESTART" blinking at 2Hz
- **Transition**: 500ms fade-in from gameplay to game-over screen
- **Background**: Frozen last frame with dark overlay, ship debris particles floating

### Screen State Machine
```
MENU (#/) → [click version button] → GAME_START
GAME_START → [press Enter, V3 only] → PLAYING  
GAME_START → PLAYING (V1/V2 start immediately)
PLAYING → [press Enter/Esc] → PAUSED
PAUSED → [Resume] → PLAYING
PAUSED → [Back to Menu] → MENU (#/)
PLAYING → [all lives lost] → GAME_OVER (V3 only, V1/V2 auto-restart)
GAME_OVER → [press Enter] → GAME_START
```

## Expected File Structure

```
src/
├── main.ts              # Router — reads URL hash, loads version or shows menu
├── menu.ts              # Main menu with neon-styled version buttons
├── v1/                  # Engine version (nova-engine)
│   ├── index.ts         # Entry point — exports start(canvas)
│   ├── game.ts          # Game loop, state management
│   ├── entities/
│   │   ├── ship.ts      # Player ship (rotation, thrust, momentum, wrapping)
│   │   ├── asteroid.ts  # Asteroids (sizes, splitting, movement)
│   │   └── bullet.ts    # Projectiles (firing, movement, lifetime)
│   ├── systems/
│   │   ├── physics.ts   # Movement, drag, screen wrapping
│   │   ├── collision.ts # Circle-based collision detection
│   │   └── wave.ts      # Wave management, difficulty scaling
│   ├── renderer.ts      # Basic rendering (white shapes on black)
│   └── types.ts         # Shared interfaces and types
├── v2/                  # Neon version (nova-artist — copied from v1, enhanced)
│   ├── index.ts         # Entry point — exports start(canvas)
│   ├── game.ts          # Copied from v1, uses neon renderer
│   ├── entities/        # Copied from v1 (logic unchanged)
│   ├── systems/         # Copied from v1 (unchanged)
│   ├── renderer.ts      # REWRITTEN — neon glow, styled shapes, neon HUD
│   ├── particles.ts     # NEW — particle system (explosions, thrust trail)
│   ├── effects.ts       # NEW — screen shake system
│   └── types.ts         # Copied from v1 (may extend)
├── v3/                  # Complete version (nova-polish — copied from v2, enhanced)
│   ├── index.ts         # Entry point — exports start(canvas)
│   ├── game.ts          # Copied from v2, adds audio + power-ups
│   ├── entities/        # Copied from v2 + powerup.ts (NEW)
│   ├── systems/         # Copied from v2 (collision updated for power-ups)
│   ├── renderer.ts      # Copied from v2 (may add power-up rendering)
│   ├── particles.ts     # Copied from v2
│   ├── effects.ts       # Copied from v2
│   ├── audio.ts         # NEW — Web Audio API sound manager
│   ├── screens.ts       # NEW — start/game-over screens
│   └── types.ts         # Copied from v2 (extended with power-up types)
```

## Versioned Architecture

The game is built in 3 progressive versions, each accessible via URL hash routes:

| Route | Version | Agent | Description |
|-------|---------|-------|-------------|
| `#/` | Menu | nova-engine (scaffolds) | Main menu with neon-styled buttons linking to each version |
| `#/v1` | Engine | nova-engine | Core gameplay — white shapes on black, basic HUD, no effects |
| `#/v2` | Neon | nova-artist | Same gameplay + neon synthwave visuals (glow, particles, screen shake) |
| `#/v3` | Complete | nova-polish | Full experience + audio, power-ups, start/game-over screens |

### Router (`src/main.ts`)
- Reads the URL hash (e.g., `#/v1`, `#/v2`, `#/v3`)
- If no hash or `#/`, shows the menu
- Each version exports a `start(canvas: HTMLCanvasElement)` function
- Router creates the canvas and calls the appropriate version's start function
- Uses dynamic `import()` for V2 and V3 so the app works before those directories exist

### Menu (`src/menu.ts`)
- Dark background (#0a0a1a) matching game aesthetic
- Neon-styled buttons for each available version
- Title "NOVA DRIFT" with glow effect
- Each button shows: version number, subtitle (e.g., "V1: Engine", "V2: Neon", "V3: Complete")
- Buttons link to hash routes (`#/v1`, `#/v2`, `#/v3`)
- V2 and V3 buttons start hidden/disabled; each agent enables their button when done

### Version Entry Points
Each version MUST export: `export function start(canvas: HTMLCanvasElement): void`

### Key Principle
Each version is **self-contained** in its own directory. Agents NEVER modify previous versions. This allows the audience to click between V1/V2/V3 to see the dramatic progression.

## Build Order

1. **nova-engine** scaffolds the project, creates router + menu, and builds V1 in `src/v1/` (playable but basic)
2. **nova-artist** copies V1 into `src/v2/`, transforms visuals to neon synthwave, enables V2 menu button (stunning but silent)
3. **nova-polish** copies V2 into `src/v3/`, adds audio, power-ups, game screens, enables V3 menu button (complete experience)
