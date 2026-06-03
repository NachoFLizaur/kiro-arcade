import { type Invader, INVADER_W, INVADER_H, rowToType, invaderPoints } from './invader';
import { createInvaderBullet, type Bullet } from './bullet';

const COLS = 11;
const ROWS = 5;
const H_SPACING = 50;
const V_SPACING = 45;
const EDGE_MARGIN = 20;
const DROP_DIST = 20;
const BASE_SPEED = 40;
const SPEED_INCREASE = 0.05; // 5% per kill

export interface Formation {
  invaders: Invader[];
  /** current horizontal velocity px/s (positive = right) */
  vx: number;
  /** fire interval ms */
  fireInterval: number;
  fireTimer: number;
  /** base Y for top row */
  baseY: number;
}

export function createFormation(wave: number, fireInterval: number): Formation {
  const baseY = Math.min(80 + (wave - 1) * 20, 200);
  const totalW = (COLS - 1) * H_SPACING;
  const startX = (1000 - totalW) / 2;

  const invaders: Invader[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const type = rowToType(r);
      invaders.push({
        type, row: r, col: c,
        x: startX + c * H_SPACING,
        y: baseY + r * V_SPACING,
        alive: true,
        points: invaderPoints(type),
      });
    }
  }

  return {
    invaders,
    vx: BASE_SPEED,
    fireInterval,
    fireTimer: fireInterval,
    baseY,
  };
}

export function updateFormation(f: Formation, dt: number, bullets: Bullet[]): void {
  const alive = f.invaders.filter(i => i.alive);
  if (alive.length === 0) return;

  // Move horizontally
  for (const inv of alive) inv.x += f.vx * dt;

  // Check edge collision
  const leftmost  = Math.min(...alive.map(i => i.x - INVADER_W / 2));
  const rightmost = Math.max(...alive.map(i => i.x + INVADER_W / 2));

  if ((f.vx > 0 && rightmost >= 1000 - EDGE_MARGIN) ||
      (f.vx < 0 && leftmost  <= EDGE_MARGIN)) {
    f.vx = -f.vx;
    for (const inv of alive) inv.y += DROP_DIST;
  }

  // Invader shooting
  f.fireTimer -= dt * 1000;
  if (f.fireTimer <= 0) {
    f.fireTimer = f.fireInterval;
    const bottomRow = getBottomRowInvaders(f);
    if (bottomRow.length > 0) {
      const shooter = bottomRow[Math.floor(Math.random() * bottomRow.length)];
      if (bullets.filter(b => b.owner === 'invader' && b.active).length < 3) {
        bullets.push(createInvaderBullet(shooter.x, shooter.y + INVADER_H / 2));
      }
    }
  }
}

/** Call when an invader is destroyed to increase speed */
export function onInvaderKilled(f: Formation): void {
  const sign = f.vx >= 0 ? 1 : -1;
  f.vx = sign * Math.abs(f.vx) * (1 + SPEED_INCREASE);
}

function getBottomRowInvaders(f: Formation): Invader[] {
  // For each column, find the alive invader with the highest row index
  const byCol = new Map<number, Invader>();
  for (const inv of f.invaders) {
    if (!inv.alive) continue;
    const cur = byCol.get(inv.col);
    if (!cur || inv.row > cur.row) byCol.set(inv.col, inv);
  }
  return Array.from(byCol.values());
}

export function allDead(f: Formation): boolean {
  return f.invaders.every(i => !i.alive);
}

export function anyInvaderReachedPlayer(f: Formation): boolean {
  return f.invaders.some(i => i.alive && i.y + INVADER_H / 2 >= 630);
}
