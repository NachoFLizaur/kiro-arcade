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
import { drawScanLines } from './effects';

const FONT = '"Press Start 2P", monospace';

// Stars generated once
const STARS = Array.from({ length: 80 }, () => ({
  x: Math.random() * 1000,
  y: Math.random() * 700,
  r: Math.random() * 1.5 + 0.5,
  a: Math.random() * 0.5 + 0.2,
}));

function glow(ctx: CanvasRenderingContext2D, color: string, blur: number): void {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
}

function noGlow(ctx: CanvasRenderingContext2D): void {
  ctx.shadowBlur = 0;
}

export function clearScreen(ctx: CanvasRenderingContext2D, scanOffset: number): void {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, 1000, 700);

  // Stars
  ctx.save();
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  drawScanLines(ctx, scanOffset);
}

export function drawCannon(ctx: CanvasRenderingContext2D, cannon: Cannon, now: number): void {
  if (!cannon.alive) return;
  if (isInvulnerable(cannon) && Math.floor(now / 125) % 2 === 0) return;

  ctx.save();
  ctx.fillStyle = '#00ffff';
  glow(ctx, '#00ffff', 18);
  const x = cannon.x - CANNON_W / 2;
  const y = CANNON_Y - CANNON_H / 2;
  ctx.fillRect(x, y + 6, CANNON_W, CANNON_H - 6);
  ctx.fillRect(cannon.x - 4, y, 8, 10);
  noGlow(ctx);
  ctx.restore();
}

export function drawFormation(ctx: CanvasRenderingContext2D, formation: Formation, elapsed: number): void {
  ctx.save();
  for (let idx = 0; idx < formation.invaders.length; idx++) {
    const inv = formation.invaders[idx];
    if (!inv.alive) continue;

    const color = inv.type === 'top' ? '#00ffff' : inv.type === 'middle' ? '#ff00ff' : '#8b5cf6';

    // Breathing: 1Hz sine, ±5%, phase offset by index
    const phase = (elapsed * Math.PI * 2) + idx * 0.3;
    const scale = 1 + 0.05 * Math.sin(phase);

    ctx.save();
    ctx.translate(inv.x, inv.y);
    ctx.scale(scale, scale);

    ctx.fillStyle = color;
    glow(ctx, color, 14);

    const hw = INVADER_W / 2;
    const hh = INVADER_H / 2;
    // Body
    ctx.fillRect(-hw + 4, -hh, INVADER_W - 8, INVADER_H - 6);
    ctx.fillRect(-hw, -hh + 6, INVADER_W, INVADER_H - 12);
    // Legs
    ctx.fillRect(-hw + 2, hh - 8, 6, 8);
    ctx.fillRect(hw - 8, hh - 8, 6, 8);

    noGlow(ctx);
    ctx.restore();
  }
  ctx.restore();
}

export function drawBullets(ctx: CanvasRenderingContext2D, bullets: Bullet[]): void {
  ctx.save();
  for (const b of bullets) {
    if (!b.active) continue;
    const color = b.owner === 'player' ? '#ff1493' : '#ff00ff';
    ctx.fillStyle = color;
    glow(ctx, color, 10);
    ctx.fillRect(b.pos.x - b.w / 2, b.pos.y - b.h / 2, b.w, b.h);
  }
  noGlow(ctx);
  ctx.restore();
}

export function drawBarriers(ctx: CanvasRenderingContext2D, barriers: Barrier[]): void {
  ctx.save();
  const totalCols = 20;
  const totalBlocks = 20 * 16;

  for (const barrier of barriers) {
    const alive = barrier.blocks.filter(Boolean).length;
    const ratio = alive / totalBlocks;
    // Dim color as barrier takes damage
    const intensity = Math.round(ratio * 255);
    const r = Math.round(0x39 * ratio);
    const g = intensity;
    const b = Math.round(0x14 * ratio);
    const color = `rgb(${r},${g},${b})`;
    const glowColor = `rgba(57,255,20,${ratio * 0.8})`;

    ctx.fillStyle = color;
    glow(ctx, glowColor, 8);

    for (let i = 0; i < barrier.blocks.length; i++) {
      if (!barrier.blocks[i]) continue;
      const c = i % totalCols;
      const row = Math.floor(i / totalCols);
      ctx.fillRect(
        barrier.x + c * BLOCK_SIZE,
        barrier.y + row * BLOCK_SIZE,
        BLOCK_SIZE - 1,
        BLOCK_SIZE - 1,
      );
    }
  }
  noGlow(ctx);
  ctx.restore();
}

export function drawUFO(ctx: CanvasRenderingContext2D, ufo: UFO): void {
  if (!ufo.active) return;
  ctx.save();
  ctx.fillStyle = '#ffd700';
  glow(ctx, '#ffd700', 20);
  const x = ufo.x - UFO_W / 2;
  const y = UFO_Y - UFO_H / 2;
  ctx.fillRect(x + 8, y, UFO_W - 16, UFO_H);
  ctx.fillRect(x, y + 6, UFO_W, UFO_H - 8);
  noGlow(ctx);
  ctx.restore();
}

export function drawHUD(ctx: CanvasRenderingContext2D, state: GameState, _cannon: Cannon): void {
  ctx.save();
  ctx.font = `10px ${FONT}`;

  // Score — cyan
  ctx.fillStyle = '#00ffff';
  glow(ctx, '#00ffff', 12);
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE  ${state.score}`, 16, 24);

  // Hi-score — hot pink
  ctx.fillStyle = '#ff1493';
  glow(ctx, '#ff1493', 12);
  ctx.textAlign = 'center';
  ctx.fillText(`HI  ${state.highScore}`, 500, 24);

  // Wave — white
  ctx.fillStyle = '#ffffff';
  glow(ctx, '#ffffff', 8);
  ctx.textAlign = 'right';
  ctx.fillText(`WAVE ${state.wave}`, 984, 24);

  // Lives — small cannon icons in cyan
  ctx.fillStyle = '#00ffff';
  glow(ctx, '#00ffff', 10);
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', 16, 688);
  for (let i = 0; i < state.lives; i++) {
    const lx = 80 + i * 24;
    ctx.fillRect(lx, 678, 14, 10);
    ctx.fillRect(lx + 5, 672, 4, 6);
  }

  noGlow(ctx);
  ctx.restore();
}

export function drawPause(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,26,0.7)';
  ctx.fillRect(0, 0, 1000, 700);

  ctx.fillStyle = '#00ffff';
  glow(ctx, '#00ffff', 20);
  ctx.font = `24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', 500, 290);

  ctx.fillStyle = '#ffffff';
  glow(ctx, '#ffffff', 8);
  ctx.font = `12px ${FONT}`;
  ctx.fillText('ENTER / ESC — RESUME', 500, 360);
  ctx.fillText('BACKSPACE — BACK TO MENU', 500, 400);

  noGlow(ctx);
  ctx.restore();
}

export function drawWaveTransition(ctx: CanvasRenderingContext2D, wave: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(10,10,26,0.6)';
  ctx.fillRect(0, 0, 1000, 700);

  ctx.fillStyle = '#00ffff';
  glow(ctx, '#00ffff', 20);
  ctx.font = `20px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`WAVE ${wave}`, 500, 350);

  noGlow(ctx);
  ctx.restore();
}
