# NEON BATTALION — Build Architecture Plan

## Project: Neon Synthwave Space Invaders
- Tech: HTML5 Canvas + TypeScript + Vite, no runtime dependencies
- Canvas: 1000×700 px @ 60fps, delta-time physics
- 3 progressive versions accessible via URL hash routes

## Versioned Architecture

| Route | Directory | Agent | Description |
|-------|-----------|-------|-------------|
| `#/` | `src/menu.ts` | nova-engine | Main menu with neon-styled version buttons |
| `#/v1` | `src/v1/` | nova-engine | Core mechanics — white shapes, basic HUD |
| `#/v2` | `src/v2/` | nova-artist | Same gameplay + neon CRT visuals, particles, breathing |
| `#/v3` | `src/v3/` | nova-polish | Full experience + heartbeat audio, power-ups, screens |

## Entity & System Decomposition

### Entities (V1)
- **Cannon** — player ship, horizontal movement, shooting cooldown, lives, invulnerability
- **Invader** — single alien, type by row, alive state, breathing offset
- **Formation** — 5×11 grid manager, march logic (right→drop→left→drop), speed scaling
- **Bullet** — player + invader bullets, direction, speed, owner
- **Barrier** — 4 destructible barriers, ~20×16 block grid, classic arch shape
- **UFO** — mystery ship, horizontal flight at top, random spawn 20-40s

### Systems (V1)
- **physics** — movement, bounds checking
- **collision** — AABB checks (bullet↔invader, bullet↔barrier, bullet↔player, invader↔barrier)
- **wave** — wave management, difficulty scaling per wave

### Visual Effects (V2)
- **renderer** — neon glow via shadowBlur, styled shapes
- **particles** — explosion bursts (10-15 in row color), cannon trail
- **effects** — screen shake (8px, 300ms decay), CRT scan lines (0.03 alpha, 3px stripes)
- **breathing** — invader scale pulse (1Hz sine, ±5%)
- **bullet trails** — short-lived afterglow

### Polish Layer (V3)
- **audio** — Web Audio API: heartbeat march (4-note bass, tempo scales), shoot, explosion, death, UFO warble, wave clear, power-up, shield break
- **power-ups** — rapid fire (gold), double shot (magenta), shield (cyan); dropped by destroyed UFO
- **screens** — start screen, game over screen, pause menu

## Build Order

1. **nova-engine** — scaffolds Vite project, creates router (`src/main.ts`), menu (`src/menu.ts`), and V1 in `src/v1/`
2. **nova-qa** — QA Gate 1: review V1 code, write & run tests for core mechanics
3. **nova-artist** — copies V1 → `src/v2/`, transforms visuals, enables V2 menu button
4. **nova-qa** — QA Gate 2: review V2, regression check V1
5. **nova-polish** — copies V2 → `src/v3/`, adds audio + power-ups + screens, enables V3 menu button
6. **nova-qa** — QA Gate 3: full spec compliance, all tests pass

## Validation Strategy
- After each agent: run `npm run build`, check route works, verify previous versions untouched
- After QA: read report, retry agent (max 2x) on FAIL

## Key Risks & Mitigations
- **Risk**: Agents modify previous versions → enforce "self-contained directory" rule in MUST NOT DO
- **Risk**: Audio autoplay policy → require AudioContext init on first user gesture (in spec)
- **Risk**: Frame-rate dependence → require delta-time physics in all updates
- **Risk**: Canvas testing → QA tests pure logic only (collision, wave, scoring), not rendering
