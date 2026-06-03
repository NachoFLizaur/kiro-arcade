export interface Effects {
  shakeIntensity: number;   // px, decays to 0
  shakeDuration: number;    // ms remaining
  scanOffset: number;       // px, scrolls downward
}

export function createEffects(): Effects {
  return { shakeIntensity: 0, shakeDuration: 0, scanOffset: 0 };
}

export function startShake(fx: Effects): void {
  fx.shakeIntensity = 8;
  fx.shakeDuration = 300;
}

export function updateEffects(fx: Effects, dt: number): void {
  if (fx.shakeDuration > 0) {
    fx.shakeDuration -= dt * 1000;
    fx.shakeIntensity = fx.shakeDuration > 0 ? 8 * (fx.shakeDuration / 300) : 0;
  }
  // Scan lines scroll at ~30px/s
  fx.scanOffset = (fx.scanOffset + 30 * dt) % 3;
}

export function applyShake(ctx: CanvasRenderingContext2D, fx: Effects): void {
  if (fx.shakeIntensity <= 0) return;
  const dx = (Math.random() * 2 - 1) * fx.shakeIntensity;
  const dy = (Math.random() * 2 - 1) * fx.shakeIntensity;
  ctx.translate(dx, dy);
}

export function drawScanLines(ctx: CanvasRenderingContext2D, offset: number): void {
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.03)';
  for (let y = (offset % 3) - 3; y < 700; y += 3) {
    ctx.fillRect(0, y, 1000, 1);
  }
  ctx.restore();
}
