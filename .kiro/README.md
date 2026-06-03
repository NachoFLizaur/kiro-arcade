# Nova Agents — the `.kiro` Game Builder for Kiro CLI

This is the `.kiro` configuration directory: a reusable team of Kiro CLI agents that can build any browser-based HTML5 Canvas game from a specification file. Copy this entire directory into your own project as its `.kiro` folder to put the agent team to work.

## Architecture

```
┌─────────────────────────────────────────────┐
│              ORCHESTRATOR                   │
│            "nova-director"                  │
└──────┬─────────┬─────────┬─────────┬────────┘
       │         │         │         │
       ▼         ▼         ▼         ▼
  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐
  │ ENGINE │ │ ARTIST │ │ POLISH │ │   QA   │
  └────────┘ └────────┘ └────────┘ └────────┘
```

| Agent | Role |
|-------|------|
| **nova-director** | Orchestrator — plans, delegates, validates, integrates |
| **nova-engine** | Builds V1 — core mechanics, physics, game loop, basic rendering |
| **nova-artist** | Builds V2 — copies V1, adds visual effects (glow, particles, screen shake) |
| **nova-polish** | Builds V3 — copies V2, adds audio (Web Audio API), power-ups, game screens |
| **nova-qa** | Quality gate — reviews code, writes tests, validates spec compliance after each version |

## Quick Start

### 1. Copy to your project

```bash
# Create a new project directory
mkdir my-game && cd my-game

# Copy this .kiro directory in as your project's Kiro configuration
cp -r /path/to/kiro-arcade/.kiro .kiro
```

### 2. Add your game spec

Create a game specification file inside `.kiro/steering/`:

```bash
mkdir -p .kiro/steering/my-game
# Create .kiro/steering/my-game/game-spec.md with your game specification
```

See the `examples/` section below for reference specs.

### 3. Run

Activate the orchestrator agent — either launch Kiro CLI with it directly (`kiro-cli --agent nova-director`), or switch to it from a running Kiro CLI session with `/agent nova-director` — then run:

```
Build the game defined in the game specification. Read the spec, plan the architecture, 
and delegate to your team. Build all 3 versions (V1: engine, V2: visuals, V3: complete).
```

The director will read your spec, plan the build, and delegate to the specialists. You'll get:
- `#/v1` — Engine version (basic gameplay, white shapes)
- `#/v2` — Visual version (styled according to your spec)
- `#/v3` — Complete version (audio, power-ups, screens)

## Game Spec Requirements

Your `game-spec.md` must include these sections for the agents to work correctly:

| Section | Required By | Description |
|---------|-------------|-------------|
| **Game Concept** | All agents | What the game is, theme, inspiration |
| **Tech Stack** | nova-engine | Should be: HTML5 Canvas + TypeScript + Vite |
| **Visual Style** | nova-artist | Color palette, effects, background style, typography |
| **Gameplay Features** | nova-engine | Entities, mechanics, rules (mapped to agent layers) |
| **Controls** | nova-engine | Key bindings |
| **Physics Parameters** | nova-engine | Speeds, sizes, timings, canvas dimensions |
| **Scoring & Difficulty** | nova-engine | Points, lives, wave progression, game over conditions |
| **Audio Design** | nova-polish | Sound recipes (Web Audio API synthesis details) |
| **Power-Up System** | nova-polish | Types, spawn rules, effects, durations |
| **Screens & Menus** | nova-polish | Start, pause, game over screen designs |
| **Versioned Architecture** | All agents | Route table (V1/V2/V3), entry point contract |
| **Build Order** | nova-director | Agent sequence |

## Versioned Output

The agents build 3 progressive versions accessible via URL hash routes:

| Route | What You Get |
|-------|-------------|
| `#/` | Main menu with version buttons |
| `#/v1` | Core gameplay — basic rendering, no effects, no audio |
| `#/v2` | Same gameplay + visual style from spec (glow, particles, etc.) |
| `#/v3` | Full experience + audio, power-ups, game screens |

Click between versions to see the dramatic progression!

## Examples

Two example game specs are available:

| Game | Spec Location | Description |
|------|--------------|-------------|
| **NOVA DRIFT** | `../nova-drift/.kiro/steering/nova-drift/game-spec.md` | Neon Synthwave Asteroids |
| **NEON BATTALION** | `../neon-battalion/.kiro/steering/space-invaders/game-spec.md` | Neon Synthwave Space Invaders |

Copy either as a starting point for your own game spec.

## File Structure After Build

```
your-project/
├── .kiro/
│   ├── agents/           (5 agent configs)
│   ├── prompts/          (5 agent prompts)
│   ├── steering/         (your game spec)
│   └── notepads/         (runtime: agent reports, QA results)
├── src/
│   ├── main.ts           (router)
│   ├── menu.ts           (main menu)
│   ├── v1/               (engine version)
│   ├── v2/               (visual version)
│   └── v3/               (complete version)
├── index.html
├── package.json
├── tsconfig.json
└── vitest.config.ts      (created by nova-qa)
```
