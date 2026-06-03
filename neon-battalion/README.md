# Neon Battalion

A neon synthwave Space Invaders experience built with TypeScript and HTML5 Canvas.

## About

Defend Earth from waves of descending invaders. Move your cannon left and right, fire upward, and destroy the alien formation before they reach you. Bonus UFOs fly across the top for extra points, and destructible barriers provide temporary cover.

## Versions

The game ships in three progressive versions, each playable from the main menu:

- **V1 — Engine**: Core mechanics with clean white-on-black visuals
- **V2 — Neon**: Glow effects, particles, screen shake, starfield, and CRT scan lines
- **V3 — Complete**: Web Audio synthesis, power-ups (Shield, Rapid Fire, Double Shot), start/game-over screens, and full polish

## Controls

### Main Menu

| Key | Action |
|-----|--------|
| ↑ / ↓ | Navigate version select |
| Enter | Start selected version |

### In-Game

| Key | Action |
|-----|--------|
| ← / → | Move cannon |
| Space | Fire |
| Enter / Escape | Pause |
| ↑ / ↓ | Navigate pause menu |
| Enter | Confirm selection |

## Running Locally

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- npm (included with Node.js)

### Setup

```bash
cd neon-battalion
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
