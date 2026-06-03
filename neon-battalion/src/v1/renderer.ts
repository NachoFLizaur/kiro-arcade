import type { Cannon } from './entities/cannon';
import { CANNON_W, CANNON_H, CANNON_Y, isInvulnerable } from './entities/cannon';
import type { Formation } from './entities/formation';
import { INVADER_W, INVADER_H } from './entities/invader';
import type { Bullet } from './entities/bullet';
import type { Barrier } from './entities/barrier';
import { BLOCK_SIZE } from './entities/barrier';
import type { UFO } from './entities/ufo';
import { UFO_W, UFO_H, UFO_Y } from './entities/ufo';
import type { GameState } from './types';

const FONT = '"Press Start 2P", monospace';

export function clearScreen(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, 1000, 700);
}

export function drawCannon(ctx: CanvasRenderingContext2D, cannon: Cannon, now: number): void {
  if (!cannon.alive) return;
  // Blink at 8Hz during invulnerability
  if (isInvulnerable(cannon) && Math.floor(now / 125) % 2 === 0) return;

  ctx.fillStyle = '#ffffff';
  const x = cannon.x - CANNON_W / 2;
  const y = CANNON_Y - CANNON_H / 2;
  // Base rectangle
  ctx.fillRect(x, y + 6, CANNON_W, CANNON_H - 6);
  // Barrel (centered, narrower)
  ctx.fillRect(cannon.x - 4, y, 8, 10);
}

export function drawFormation(ctx: CanvasRenderingContext2D, formation: Formation): void {
  for (const inv of formation.invaders) {
    if (!inv.alive) continue;
    // Color by type
    ctx.fillStyle = inv.type === 'top' ? '#cccccc' : inv.type === 'middle' ? '#aaaaaa' : '#888888';
    const x = inv.x - INVADER_W / 2;
    const y = inv.y - INVADER_H / 2;
    // Simple invader shape: body + two "legs"
    ctx.fillRect(x + 4, y, INVADER_W - 8, INVADER_H - 6);
    ctx.fillRect(x, y + 6, INVADER_W, INVADER_H - 12);
    // Legs
    ctx.fillRect(x + 2, y + INVADER_H - 8, 6, 8);
    ctx.fillRect(x + INVADER_W - 8, y + INVADER_H - 8, 6, 8);
  }
}

export function drawBullets(ctx: CanvasRenderingContext2D, bullets: Bullet[]): void {
  for (const b of bullets) {
    if (!b.active) continue;
    ctx.fillStyle = b.owner === 'player' ? '#ffffff' : '#aaaaaa';
    ctx.fillRect(b.pos.x - b.w / 2, b.pos.y - b.h / 2, b.w, b.h);
  }
}

export function drawBarriers(ctx: CanvasRenderingContext2D, barriers: Barrier[]): void {
  ctx.fillStyle = '#39ff14';
  const totalCols = 20;
  for (const barrier of barriers) {
    for (let i = 0; i < barrier.blocks.length; i++) {
      if (!barrier.blocks[i]) continue;
      const c = i % totalCols;
      const r = Math.floor(i / totalCols);
      ctx.fillRect(
        barrier.x + c * BLOCK_SIZE,
        barrier.y + r * BLOCK_SIZE,
        BLOCK_SIZE - 1,
        BLOCK_SIZE - 1,
      );
    }
  }
}

export function drawUFO(ctx: CanvasRenderingContext2D, ufo: UFO): void {
  if (!ufo.active) return;
  ctx.fillStyle = '#ffd700';
  const x = ufo.x - UFO_W / 2;
  const y = UFO_Y - UFO_H / 2;
  ctx.fillRect(x + 8, y, UFO_W - 16, UFO_H);
  ctx.fillRect(x, y + 6, UFO_W, UFO_H - 8);
}

export function drawHUD(ctx: CanvasRenderingContext2D, state: GameState, _cannon: Cannon): void {
  ctx.fillStyle = '#ffffff';
  ctx.font = `10px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${state.score}`, 16, 24);

  ctx.textAlign = 'center';
  ctx.fillText(`HI  ${state.highScore}`, 500, 24);

  ctx.textAlign = 'right';
  ctx.fillText(`WAVE ${state.wave}`, 984, 24);

  // Lives — draw small cannon icons
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 16, 688);
  for (let i = 0; i < state.lives; i++) {
    const lx = 80 + i * 24;
    ctx.fillRect(lx, 678, 14, 10);
    ctx.fillRect(lx + 5, 672, 4, 6);
  }
}

export function drawPause(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = 'rgba(10,10,26,0.75)';
  ctx.fillRect(0, 0, 1000, 700);

  ctx.fillStyle = '#00ffff';
  ctx.font = `24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 500, 290);

  ctx.fillStyle = '#ffffff';
  ctx.font = `12px ${FONT}`;
  ctx.fillText('ENTER / ESC — RESUME', 500, 360);
  ctx.fillText('BACKSPACE — BACK TO MENU', 500, 400);
}

export function drawWaveTransition(ctx: CanvasRenderingContext2D, wave: number): void {
  ctx.fillStyle = 'rgba(10,10,26,0.6)';
  ctx.fillRect(0, 0, 1000, 700);
  ctx.fillStyle = '#00ffff';
  ctx.font = `20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`WAVE ${wave}`, 500, 350);
}
