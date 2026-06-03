# NEON BATTALION — Game Specification

> This is the shared game specification read by all agents. It is **immutable** — do not modify this file.

## Game Concept

**NEON BATTALION** — Neon Synthwave Space Invaders. A modern visual take on the 1978 classic. Rows of alien invaders march across and down the screen while the player defends from below. Think: Tron meets Galaga meets the original Space Invaders.

## Tech Stack

| Component | Choice | Rationale |
|---|---|---|
| Rendering | HTML5 Canvas | Universal, no dependencies, runs in any browser |
| Language | TypeScript | Type safety, good for demo (shows real engineering) |
| Build tool | Vite | Fast dev server, instant HMR, minimal config |
| Dependencies | None (runtime) | Keeps the demo clean — no framework debates |

## Visual Style

- **Background**: Deep dark (#0a0a1a) with subtle horizontal scan lines (CRT effect) — thin semi-transparent lines scrolling slowly downward to simulate a retro monitor
- **Objects**: All game entities rendered as glowing neon shapes with bloom/glow effects (Canvas `shadowBlur`)
- **Color palette**:
  - Cyan `#00ffff` — player cannon, shield power-up
  - Magenta `#ff00ff` — middle-row invaders, double-shot power-up
  - Electric purple `#8b5cf6` — bottom-row invaders, ambient effects
  - Hot pink `#ff1493` — UI accents, player bullets
  - Neon green `#39ff14` — destructible barriers
  - Gold `#ffd700` — UFO/mystery ship, rapid-fire power-up
  - Cyan (top-row invaders) `#00ffff` — top-row invaders share player color for visual hierarchy
  - White `#ffffff` — stars, text highlights
- **Effects**:
  - Particle explosions when invaders are destroyed (burst in the invader's row color, 10-15 particles)
  - CRT scan line overlay (subtle, ~0.03 alpha horizontal lines every 3px)
  - Invader "breathing" animation (subtle scale pulse in formation, sine wave at 1Hz, ±5% size)
  - Player cannon glow trail (short cyan afterimage on movement)
  - Screen shake on player death (intensity 8px, decay over 300ms)
  - Bullet trails with short-lived afterglow (hot pink for player, magenta for invaders)
  - Barrier blocks glow green, dim as they take damage
- **Typography**: Retro-futuristic font — "Press Start 2P" or "Orbitron" from Google Fonts
- **Overall feel**: Dark, glowing, menacing — the invader formation should feel like a looming threat descending from above

## Gameplay Features

Each layer maps to a specialist agent's responsibility:

| Layer | Features | Agent |
|---|---|---|
| **1. Core Mechanics** | Player cannon: horizontal movement (left/right), shooting upward with cooldown. Invader grid: 5 rows × 11 columns marching right → drop → left → drop, speed increases as invaders are destroyed. Invader shooting: random bottom-row invaders fire downward. Collision detection for all bullet/entity interactions. | nova-engine |
| **2. Shields & Barriers** | 4 destructible barriers between player and invaders. Each barrier is a grid of small blocks (~20×16 blocks per barrier). Blocks destroyed on contact with any bullet (player or invader). Invaders passing through also destroy barrier blocks. | nova-engine |
| **3. Visual FX** | Neon glow rendering (shadowBlur), particle system for invader explosions, CRT scan line background effect, invader breathing animation, cannon glow trail, screen shake on player death, bullet trails | nova-artist |
| **4. UI/HUD** | Score display (top-left), high score (top-center), lives counter (bottom-left, cannon icons), wave/level indicator, pause menu with resume and back-to-menu options, start screen with "NEON BATTALION" title, game over screen with score + restart prompt | nova-artist (HUD styling) + nova-polish (screens) |
| **5. Audio** | Synth-style SFX via Web Audio API — invader heartbeat march (4-note bass pattern that speeds up), player shoot (high-freq zap), invader explosion (noise burst), player death (descending sweep), UFO warble (beat frequency), wave clear (ascending arpeggio) | nova-polish |
| **6. Polish** | UFO/Mystery ship: flies across top randomly, worth 50-300 points. Power-ups dropped by UFO: rapid fire (yellow), double shot (magenta), shield (cyan). Start screen, game over screen. High score persistence via localStorage | nova-polish |

## Controls

### Main Menu
| Input | Action |
|---|---|
| `↑` / `↓` | Navigate version select (wraps around) |
| `Enter` | Start selected version |

### In-Game
| Input | Action |
|---|---|
| `←` / `A` | Move cannon left |
| `→` / `D` | Move cannon right |
| `Space` | Shoot |
| `Enter` | Start game / Restart after game over |
| `Enter` / `Escape` | Pause / Resume game |

## Physics Parameters

All values assume a 1000×700px canvas at 60fps. All physics use delta-time for frame-rate independence.

### Player Cannon
| Parameter | Value |
|-----------|-------|
| Movement speed | 300 px/s |
| Cannon width (collision) | 30 px |
| Cannon height (collision) | 20 px |
| Cannon visual size | ~36px wide, ~24px tall (trapezoid/rectangle with barrel) |
| Y position | Fixed at 650px (50px from bottom) |
| Movement bounds | 20px from left edge to 20px from right edge |

### Player Bullets
| Parameter | Value |
|-----------|-------|
| Speed | 500 px/s (upward) |
| Fire cooldown | 300ms (~3.3 shots/sec max) |
| Max active bullets | 1 (classic behavior — must wait for bullet to hit or leave screen) |
| Bullet size | 3px wide, 10px tall |

### Invader Formation
| Parameter | Value |
|-----------|-------|
| Grid size | 5 rows × 11 columns (55 invaders total) |
| Horizontal spacing | 50 px (center to center) |
| Vertical spacing | 45 px (center to center) |
| Invader collision box | 30px wide, 24px tall |
| Starting Y position | Top row at y=80 |
| Starting X position | Formation centered horizontally |

### Invader Movement
| Parameter | Value |
|-----------|-------|
| Base horizontal speed | 40 px/s |
| Speed increase per destroyed invader | +5% of current speed (compounding) |
| Drop distance | 20 px (when reaching screen edge) |
| Edge detection | Formation reverses when any invader reaches within 20px of left/right edge |
| March direction | Start moving right |

### Invader Bullets
| Parameter | Value |
|-----------|-------|
| Speed | 250 px/s (downward) |
| Base fire rate | 1 shot every 1.5 seconds (from a random bottom-row invader) |
| Fire rate increase per wave | -0.1 seconds per wave (minimum 0.5 seconds) |
| Max active invader bullets | 3 |
| Bullet size | 3px wide, 10px tall |

### Barriers
| Parameter | Value |
|-----------|-------|
| Number of barriers | 4, evenly spaced |
| Barrier block size | 4px × 4px per block |
| Barrier grid | ~20 × 16 blocks per barrier (80px × 64px total) |
| Barrier Y position | y=560 (90px above player) |
| Barrier shape | Classic arch shape (rectangular with bite taken from bottom center) |

### UFO / Mystery Ship
| Parameter | Value |
|-----------|-------|
| Speed | 100 px/s (horizontal, left-to-right or right-to-left, random) |
| Spawn interval | Random, every 20–40 seconds |
| Y position | y=35 (near top of screen) |
| Collision box | 40px wide, 16px tall |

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
| Destroy bottom-row invader (rows 4-5) | 10 |
| Destroy middle-row invader (rows 2-3) | 20 |
| Destroy top-row invader (row 1) | 30 |
| Destroy UFO/Mystery ship | 50, 100, 150, or 300 (random) |
| Collect power-up | 25 |

### Lives & Respawn
- **Starting lives**: 3
- **On death**: Cannon respawns at center-bottom position
- **Invulnerability**: 2 seconds after respawn (cannon blinks at 8Hz to indicate)
- **Extra life**: Every 5,000 points (max 5 lives)
- **Game over conditions**: All lives lost OR any invader reaches the player's row (y ≥ 630)

### Wave System
| Wave | Starting Y Offset | Base March Speed | Invader Fire Rate |
|------|-------------------|-----------------|-------------------|
| 1 | 0 (top row at y=80) | 40 px/s | 1 shot / 1.5s |
| 2 | +20px (top row at y=100) | 44 px/s (+10%) | 1 shot / 1.4s |
| 3 | +40px (top row at y=120) | 48.4 px/s (+10%) | 1 shot / 1.3s |
| N | +(N-1)×20px (cap at y=200) | 40 × 1.1^(N-1) px/s | 1 shot / max(0.5, 1.5 - (N-1)×0.1)s |

- **Delay between waves**: 2 seconds (brief "WAVE N" text display)
- **Barriers**: Fully regenerated at the start of each wave
- **Formation reset**: Invaders respawn in full 5×11 grid at the wave's starting Y offset

### High Score
- Persisted via `localStorage` key: `neon-battalion-highscore`
- Displayed on game-over screen and start screen

## Audio Design

All sounds are procedurally generated via Web Audio API — **no external audio files**.

> The AudioContext must be initialized on the first user interaction (keypress/click) to comply with browser autoplay policies.

### Sound Recipes

| Sound | Trigger | Synthesis |
|-------|---------|-----------|
| **Heartbeat march** | Continuous while invaders alive, tempo scales with invader count | 4-note bass pattern: `OscillatorNode` square wave at [120Hz, 100Hz, 80Hz, 60Hz], each note 100ms duration. Cycle repeats. Tempo: 55 invaders = 1 cycle/second, scales linearly — 1 invader = 8 cycles/second. `GainNode` at 0.2. This is the iconic Space Invaders tension builder. |
| **Player shoot** | On fire (Space key) | `OscillatorNode`: sawtooth wave, frequency sweep 1200Hz → 400Hz over 80ms. `GainNode`: sharp attack (0ms), decay to 0 over 80ms. One-shot. |
| **Invader explosion** | On invader destroyed | `AudioBufferSourceNode`: white noise buffer (150ms). `BiquadFilterNode`: bandpass, center frequency 800Hz, Q=2. `GainNode`: sharp attack, decay over 150ms. One-shot. |
| **Player death** | On player cannon destroyed | `OscillatorNode`: sine wave, frequency sweep 800Hz → 100Hz over 500ms. `GainNode`: attack at 0.3, slow decay over 500ms. |
| **UFO warble** | While UFO is visible on screen | Two `OscillatorNode`s: sine waves at 480Hz and 500Hz (creates 20Hz beat frequency). `GainNode` at 0.15. Continuous while UFO is on screen, fade out over 100ms when UFO leaves/destroyed. |
| **Wave clear** | On all invaders destroyed | Ascending arpeggio: 4 × `OscillatorNode` (sine wave): E4 (330Hz) → G#4 (415Hz) → B4 (494Hz) → E5 (659Hz). Each note 100ms, staggered by 80ms. Gentle gain envelope. |
| **Power-up collect** | On power-up collection | Quick ascending chime: 3 × `OscillatorNode` (sine wave): 660Hz → 880Hz → 1100Hz, each 50ms, staggered by 40ms. `GainNode`: bright attack, gentle decay. |
| **Shield break** | On shield absorbing a hit | White noise burst (80ms) + descending sine sweep 1000Hz → 200Hz over 150ms. |

### Audio Architecture
```typescript
// src/v3/audio.ts
export class AudioManager {
  private ctx: AudioContext;
  
  init(): void                    // Create AudioContext (call on first user gesture)
  updateMarchTempo(invaderCount: number): void  // Adjust heartbeat speed
  startMarch(): void              // Begin heartbeat loop
  stopMarch(): void               // Stop heartbeat (wave clear)
  playShoot(): void               // One-shot player laser
  playInvaderExplosion(): void    // Invader destruction
  playPlayerDeath(): void         // Player cannon destroyed
  startUFO(): void                // Begin UFO warble
  stopUFO(): void                 // Fade out UFO warble
  playWaveClear(): void           // Ascending arpeggio
  playPowerUp(): void             // Collection chime
  playShieldBreak(): void         // Shield destruction
}
```

### Volume Balance
- Heartbeat march: 0.2 gain
- Player shoot: 0.2 gain
- Invader explosion: 0.25 gain
- Player death: 0.3 gain
- UFO warble: 0.15 gain (subtle, eerie)
- Wave clear: 0.2 gain
- Power-up collect: 0.2 gain

## Power-Up System

### Spawning
- **Source**: Dropped by UFO when destroyed (100% drop rate)
- **Spawn location**: UFO's last position
- **Type selection**: Random equal probability (1/3 each)
- **Fall speed**: 30 px/s downward
- **Despawn**: When reaching bottom of screen (y > 700)
- **Max active power-ups on screen**: 1 (only one UFO at a time, so only one drop at a time)

### Collection
- **Collection radius**: 25px from cannon center
- **On collect**: Bright flash effect + chime sound + particle burst (8 particles in power-up's color)
- **Active indicator**: Small icon in top-right HUD corner showing active power-up + remaining time bar

### Power-Up Types

| Type | Color | Icon | Effect | Duration |
|------|-------|------|--------|----------|
| **Rapid Fire** | Gold (#ffd700) | Lightning bolt | Fire cooldown reduced from 300ms to 100ms. Max active bullets increased from 1 to 3. | 8 seconds |
| **Double Shot** | Magenta (#ff00ff) | Two vertical bars | Fires 2 bullets side by side (10px apart). Each bullet is independent. | 10 seconds |
| **Shield** | Cyan (#00ffff) | Circle/bubble | Semi-transparent bubble around cannon. Absorbs exactly 1 invader bullet, then breaks with effect + sound. Cannon gains 1s invulnerability after shield breaks. | Until hit |

### Visual (while falling)
- Pulsing size animation: oscillate between 0.8× and 1.2× base size (sine wave, 2Hz)
- Glow effect matching power-up color (shadowBlur 15)
- Gentle rotation: 45°/second

## Screens & Menus

### Main Menu (`src/menu.ts` — created by nova-engine)
- **Background**: Solid #0a0a1a with subtle CRT scan line effect (reuse from game if available)
- **Title**: "NEON BATTALION" in large retro font ("Press Start 2P" or "Orbitron"), centered, with cyan (#00ffff) glow effect pulsing slowly
- **Version buttons**: Vertically stacked, centered
  - "V1 — ENGINE" (always visible)
  - "V2 — NEON" (visible after nova-artist completes)
  - "V3 — COMPLETE" (visible after nova-polish completes)
- **Button style**: Dark background (#1a1a2e), border in cyan (#00ffff) with glow, hover effect (brighter glow + slight scale). Text in white.
- **Keyboard navigation**: Arrow Up/Down cycles through version buttons (wraps around). Enter launches the focused version. First button is focused by default. Mouse hover syncs with keyboard focus.
- **Subtitle**: Small text below title: "A Neon Synthwave Space Invaders Experience"
- **Back navigation**: Each game version should have a way to return to menu (via the pause menu)

### Start Screen (V3 only — `src/v3/screens.ts`)
- **Title**: "NEON BATTALION" large, glowing, centered
- **Prompt**: "PRESS ENTER TO START" blinking at 2Hz below title
- **High score**: "HIGH SCORE: {score}" displayed below prompt (from localStorage)
- **Background**: CRT scan lines + slow-descending invader silhouettes (decorative)
- **Controls hint**: Small text at bottom: "A/D or Arrows: Move • Space: Shoot • Enter: Pause"

### Pause Menu (ALL versions)
- **Trigger**: Press `Enter` during gameplay (or `Escape`)
- **Overlay**: Semi-transparent dark overlay (#0a0a1a at 0.7 alpha) over the frozen game
- **Title**: "PAUSED" centered, glowing
- **Options** (as styled buttons or text prompts):
  - "RESUME" — continue gameplay (also triggered by pressing Enter/Escape again)
  - "BACK TO MENU" — returns to main menu (`#/`)
- **Game state**: Game loop pauses (stop updating physics/entities, stop heartbeat audio), rendering stays frozen
- **Key binding**: Enter or Escape toggles pause

### Game Over Screen (V3 only — `src/v3/screens.ts`)
- **Title**: "GAME OVER" large, with red/pink (#ff1493) glow
- **Score**: "SCORE: {score}" large text below
- **High score**: "HIGH SCORE: {score}" below, with "NEW HIGH SCORE!" flashing if beaten
- **Prompt**: "PRESS ENTER TO RESTART" blinking at 2Hz
- **Transition**: 500ms fade-in from gameplay to game-over screen
- **Background**: Frozen last frame with dark overlay, invader formation slowly descending (decorative)

### Screen State Machine
```
MENU (#/) → [click version button OR press Enter on focused button] → GAME_START
GAME_START → [press Enter, V3 only] → PLAYING  
GAME_START → PLAYING (V1/V2 start immediately)
PLAYING → [press Enter/Esc] → PAUSED
PAUSED → [Resume] → PLAYING
PAUSED → [Back to Menu] → MENU (#/)
PLAYING → [all lives lost OR invaders reach player] → GAME_OVER (V3 only, V1/V2 auto-restart)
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
│   │   ├── cannon.ts    # Player cannon (horizontal movement, shooting)
│   │   ├── invader.ts   # Individual invader (type, position, alive state)
│   │   ├── formation.ts # Invader grid/formation manager (march logic, speed scaling)
│   │   ├── bullet.ts    # Player and invader bullets (direction, speed)
│   │   ├── barrier.ts   # Destructible shield barriers (block grid, damage)
│   │   └── ufo.ts       # UFO/Mystery ship (horizontal movement, random spawn)
│   ├── systems/
│   │   ├── physics.ts   # Movement, bounds checking
│   │   ├── collision.ts # AABB collision detection (bullets, barriers, entities)
│   │   └── wave.ts      # Wave management, difficulty scaling
│   ├── renderer.ts      # Basic rendering (white shapes on black)
│   └── types.ts         # Shared interfaces and types
├── v2/                  # Neon version (nova-artist — copied from v1, enhanced)
│   ├── index.ts         # Entry point — exports start(canvas)
│   ├── game.ts          # Copied from v1, uses neon renderer
│   ├── entities/        # Copied from v1 (logic unchanged)
│   ├── systems/         # Copied from v1 (unchanged)
│   ├── renderer.ts      # REWRITTEN — neon glow, CRT effect, styled shapes, neon HUD
│   ├── particles.ts     # NEW — particle system (invader explosions, cannon trail)
│   ├── effects.ts       # NEW — screen shake, CRT scan lines
│   └── types.ts         # Copied from v1 (may extend)
├── v3/                  # Complete version (nova-polish — copied from v2, enhanced)
│   ├── index.ts         # Entry point — exports start(canvas)
│   ├── game.ts          # Copied from v2, adds audio + power-ups + UFO drops
│   ├── entities/        # Copied from v2 + powerup.ts (NEW)
│   ├── systems/         # Copied from v2 (collision updated for power-ups)
│   ├── renderer.ts      # Copied from v2 (may add power-up rendering)
│   ├── particles.ts     # Copied from v2
│   ├── effects.ts       # Copied from v2
│   ├── audio.ts         # NEW — Web Audio API sound manager (heartbeat march!)
│   ├── screens.ts       # NEW — start/game-over screens
│   └── types.ts         # Copied from v2 (extended with power-up types)
```

## Versioned Architecture

The game is built in 3 progressive versions, each accessible via URL hash routes:

| Route | Version | Agent | Description |
|-------|---------|-------|-------------|
| `#/` | Menu | nova-engine (scaffolds) | Main menu with neon-styled buttons linking to each version |
| `#/v1` | Engine | nova-engine | Core gameplay — white shapes on black, basic HUD, no effects, no audio |
| `#/v2` | Neon | nova-artist | Same gameplay + neon CRT visuals, particles, invader breathing animation |
| `#/v3` | Complete | nova-polish | Full experience + heartbeat audio, power-ups, UFO drops, screens |

### Router (`src/main.ts`)
- Reads the URL hash (e.g., `#/v1`, `#/v2`, `#/v3`)
- If no hash or `#/`, shows the menu
- Each version exports a `start(canvas: HTMLCanvasElement)` function
- Router creates the canvas and calls the appropriate version's start function
- Uses dynamic `import()` for V2 and V3 so the app works before those directories exist

### Menu (`src/menu.ts`)
- Dark background (#0a0a1a) matching game aesthetic
- Neon-styled buttons for each available version
- Title "NEON BATTALION" with glow effect
- Each button shows: version number, subtitle (e.g., "V1: Engine", "V2: Neon", "V3: Complete")
- Buttons link to hash routes (`#/v1`, `#/v2`, `#/v3`)
- V2 and V3 buttons start hidden/disabled; each agent enables their button when done

### Version Entry Points
Each version MUST export: `export function start(canvas: HTMLCanvasElement): void`

### Key Principle
Each version is **self-contained** in its own directory. Agents NEVER modify previous versions. This allows the audience to click between V1/V2/V3 to see the dramatic progression.

## Build Order

1. **nova-engine** scaffolds the project, creates router + menu, and builds V1 in `src/v1/` (playable but basic — white shapes, no effects, no audio, but the invader march mechanic works)
2. **nova-artist** copies V1 into `src/v2/`, transforms visuals to neon CRT synthwave, adds invader breathing animation, enables V2 menu button (stunning but silent)
3. **nova-polish** copies V2 into `src/v3/`, adds heartbeat march audio, power-ups, UFO drops, screens, enables V3 menu button (complete experience — the heartbeat speeding up is the killer moment)
