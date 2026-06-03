# Nova Drift

A neon synthwave Asteroids experience built with TypeScript and HTML5 Canvas.

## About

Pilot a lone ship through endless waves of drifting asteroids. Rotate, thrust with momentum-based inertia, and blast the rocks before they hit you — large asteroids split into mediums, mediums into smalls, and everything wraps around the screen edges. Clear each wave to face more asteroids at higher speeds, grab power-ups dropped by the biggest rocks, and push for a new high score.

## Versions

The game ships in three progressive versions, each playable from the main menu:

- **V1 — Engine**: Core mechanics with clean white-on-black visuals
- **V2 — Neon**: Glow effects, particle explosions, ship thrust trails, screen shake, bullet trails, and an animated grid background
- **V3 — Complete**: Web Audio synthesis, power-ups (Shield, Triple Shot, Speed Boost), start/game-over screens, and high-score persistence

## Controls

### Main Menu

Click a version button (**V1**, **V2**, or **V3**) to start that version.

### In-Game

| Key | Action |
|-----|--------|
| ← / A | Rotate left |
| → / D | Rotate right |
| ↑ / W | Thrust |
| Space | Shoot |
| Enter / Escape | Pause / Resume |
| Enter | Start / Restart (on the start and game-over screens) |

## Running Locally

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- npm (included with Node.js)

### Setup

```bash
cd nova-drift
npm install
npm run dev
```

This starts the Vite dev server. Open the URL shown in your terminal (typically `http://localhost:5173`) to play.

### Production Build

```bash
npm run build
npm run preview
```

The optimized bundle is output to `dist/`. The preview command serves it locally for verification.

## Tech Stack

- TypeScript
- Vite
- HTML5 Canvas (no game frameworks)
- Web Audio API (V3 sound synthesis)
