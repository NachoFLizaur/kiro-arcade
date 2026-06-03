# Kiro Arcade

A team of [Kiro CLI](https://kiro.dev) agents that build browser-based arcade games from a single specification file — built as an **AWS Summit** demo.

Describe a game in a `game-spec.md`, point the **Nova** agent team at it, and watch them build a complete HTML5 Canvas game in three progressive versions: a bare-bones engine, a neon-styled visual pass, and a fully polished release with audio and power-ups.

## What's in this repo

| Path | What it is |
|------|------------|
| [`.kiro/`](./.kiro/README.md) | **The Nova agent suite** — the reusable game-builder you copy into your own project. See its [README](./.kiro/README.md) for the full spec format and workflow. |
| [`neon-battalion/`](./neon-battalion) | Example game #1 — **Neon Battalion**, a synthwave *Space Invaders*, built by the agents |
| [`nova-drift/`](./nova-drift) | Example game #2 — **Nova Drift**, a synthwave *Asteroids*, built by the agents |

## How it works

The `.kiro/` directory defines a five-agent team (the "Nova" team) for the Kiro CLI:

| Agent | Role |
|-------|------|
| **nova-director** | Orchestrator — reads the spec, plans, delegates, validates, integrates |
| **nova-engine** | **V1** — core mechanics: physics, collisions, game loop, scoring |
| **nova-artist** | **V2** — visual style: glow, particles, screen shake, theming |
| **nova-polish** | **V3** — audio (Web Audio API), power-ups, menus & game screens |
| **nova-qa** | Quality gate — reviews code and runs tests after every version |

The director builds three **self-contained** versions, each reachable from the game's main menu, so you can click between them and watch the progression:

```
#/        →  main menu
#/v1      →  engine    (core gameplay, plain rendering)
#/v2      →  visuals   (glow, particles, theme from the spec)
#/v3      →  complete  (audio, power-ups, game screens)
```

## Build your own game

1. **Copy the agent suite** into a fresh working directory as its `.kiro` config:

   ```bash
   mkdir my-game
   cp -r kiro-arcade/.kiro my-game/.kiro
   cd my-game
   ```

2. **Add a game spec** describing your game (mechanics, visual style, audio, power-ups):

   ```bash
   mkdir -p .kiro/steering/my-game
   # write your spec to .kiro/steering/my-game/game-spec.md
   ```

   Use either example's spec as a starting template:
   - `neon-battalion/.kiro/steering/space-invaders/game-spec.md`
   - `nova-drift/.kiro/steering/nova-drift/game-spec.md`

3. **Run the director.** Start the orchestrator agent — either launch Kiro CLI with it directly (`kiro-cli --agent nova-director`), or switch to it from a running Kiro CLI session with `/agent nova-director`. Then ask it to build the game from the spec. It will plan the architecture, delegate to the specialists, and run QA after each version.

See [`.kiro/README.md`](./.kiro/README.md) for the full spec format, required sections, and detailed workflow.

## Play the example games

Each game is a standalone Vite + TypeScript project:

```bash
cd neon-battalion   # or: cd nova-drift
npm install
npm run dev
```

Open the URL Vite prints (typically `http://localhost:5173`) and pick a version from the menu.

| Script | Action |
|--------|--------|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the Vitest suite |

## Tech stack

- **TypeScript** + **HTML5 Canvas** (no game frameworks)
- **Vite** for dev and build
- **Web Audio API** for V3 sound synthesis
- **Vitest** for tests
- **Kiro CLI** agents for the build process
