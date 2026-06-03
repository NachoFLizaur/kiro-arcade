import { drawScanLines } from './effects';

const FONT = '"Press Start 2P", monospace';
const HS_KEY = 'neon-battalion-highscore';

// Decorative falling invader silhouettes for screens
interface SilhouetteInvader {
  x: number; y: number; speed: number;
}

const silhouettes: SilhouetteInvader[] = Array.from({ length: 8 }, () => ({
  x: 80 + Math.random() * 840,
  y: Math.random() * 700,
  speed: 15 + Math.random() * 20,
}));

export function updateSilhouettes(dt: number): void {
  for (const s of silhouettes) {
    s.y += s.speed * dt;
    if (s.y > 720) { s.y = -20; s.x = 80 + Math.random() * 840; }
  }
}

function drawInvaderSilhouette(ctx: CanvasRenderingContext2D, x: number, y: number, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#8b5cf6';
  ctx.shadowColor = '#8b5cf6';
  ctx.shadowBlur = 8;
  ctx.fillRect(x - 11, y - 12, 14, 12);
  ctx.fillRect(x - 15, y - 6, 22, 10);
  ctx.fillRect(x - 13, y + 4, 6, 6);
  ctx.fillRect(x + 7, y + 4, 6, 6);
  ctx.restore();
}

export function drawStartScreen(
  ctx: CanvasRenderingContext2D,
  scanOffset: number,
  elapsed: number,
): void {
  // Background
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, 1000, 700);
  drawScanLines(ctx, scanOffset);

  // Decorative invaders
  for (const s of silhouettes) {
    drawInvaderSilhouette(ctx, s.x, s.y, 0.15);
  }

  // Title
  ctx.save();
  const pulse = 0.7 + 0.3 * Math.sin(elapsed * Math.PI); // 0.5Hz pulse
  ctx.shadowColor = '#00ffff';
  ctx.shadowBlur = 20 + pulse * 20;
  ctx.fillStyle = '#00ffff';
  ctx.font = `28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('NEON BATTALION', 500, 240);
  ctx.restore();

  // Subtitle
  ctx.save();
  ctx.fillStyle = '#8b5cf6';
  ctx.font = `8px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('A NEON SYNTHWAVE SPACE INVADERS EXPERIENCE', 500, 275);
  ctx.restore();

  // Blinking prompt (2Hz)
  if (Math.floor(elapsed * 4) % 2 === 0) {
    ctx.save();
    ctx.shadowColor = '#ff1493';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ff1493';
    ctx.font = `12px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('PRESS ENTER TO START', 500, 340);
    ctx.restore();
  }

  // High score
  const hs = parseInt(localStorage.getItem(HS_KEY) ?? '0', 10);
  ctx.save();
  ctx.fillStyle = '#ffd700';
  ctx.shadowColor = '#ffd700';
  ctx.shadowBlur = 10;
  ctx.font = `10px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`HIGH SCORE: ${hs}`, 500, 390);
  ctx.restore();

  // Controls hint
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = `7px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('A/D or ARROWS: MOVE  \u2022  SPACE: SHOOT  \u2022  ENTER: PAUSE', 500, 660);
  ctx.restore();
}

export function drawGameOverScreen(
  ctx: CanvasRenderingContext2D,
  score: number,
  highScore: number,
  isNewHigh: boolean,
  elapsed: number,
  fadeAlpha: number,
  scanOffset: number,
): void {
  // Dark overlay (fade-in)
  ctx.save();
  ctx.globalAlpha = Math.min(fadeAlpha, 0.85);
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, 1000, 700);
  ctx.globalAlpha = 1;
  ctx.restore();

  if (fadeAlpha < 0.3) return; // wait for fade

  const textAlpha = Math.min((fadeAlpha - 0.3) / 0.7, 1);

  ctx.save();
  ctx.globalAlpha = textAlpha;

  drawScanLines(ctx, scanOffset);

  // Decorative invaders
  for (const s of silhouettes) {
    drawInvaderSilhouette(ctx, s.x, s.y, 0.1);
  }

  // GAME OVER title
  ctx.shadowColor = '#ff1493';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#ff1493';
  ctx.font = `28px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', 500, 240);

  // Score
  ctx.shadowColor = '#ffffff';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#ffffff';
  ctx.font = `14px ${FONT}`;
  ctx.fillText(`SCORE: ${score}`, 500, 310);

  // High score
  ctx.fillStyle = '#ffd700';
  ctx.shadowColor = '#ffd700';
  ctx.shadowBlur = 10;
  ctx.font = `10px ${FONT}`;
  ctx.fillText(`HIGH SCORE: ${highScore}`, 500, 355);

  // New high score flash
  if (isNewHigh && Math.floor(elapsed * 4) % 2 === 0) {
    ctx.fillStyle = '#ffd700';
    ctx.shadowColor = '#ffd700';
    ctx.shadowBlur = 20;
    ctx.font = `10px ${FONT}`;
    ctx.fillText('NEW HIGH SCORE!', 500, 390);
  }

  // Blinking restart prompt (2Hz)
  if (Math.floor(elapsed * 4) % 2 === 0) {
    ctx.shadowColor = '#ff1493';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ff1493';
    ctx.font = `10px ${FONT}`;
    ctx.fillText('PRESS ENTER TO RESTART', 500, 450);
  }

  ctx.restore();
}
