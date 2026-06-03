export interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number;   // 0..1, decreases to 0
  decay: number;  // life units per second
  size: number;
  color: string;
}

const pool: Particle[] = [];

export function updateParticles(dt: number): void {
  for (let i = pool.length - 1; i >= 0; i--) {
    const p = pool[i];
    p.life -= p.decay * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.life <= 0) pool.splice(i, 1);
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  for (const p of pool) {
    const alpha = p.life;
    const sz = p.size * p.life;
    ctx.globalAlpha = alpha;
    ctx.shadowBlur = 6;
    ctx.shadowColor = p.color;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.restore();
}

function emit(x: number, y: number, color: string, count: number, speed: number, size: number, decay: number): void {
  if (pool.length >= 500) return;
  const toAdd = Math.min(count, 500 - pool.length);
  for (let i = 0; i < toAdd; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = speed * (0.4 + Math.random() * 0.6);
    pool.push({
      x, y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      life: 1,
      decay,
      size,
      color,
    });
  }
}

/** Invader explosion: 10-15 particles in invader's color, ~600ms */
export function emitInvaderExplosion(x: number, y: number, color: string): void {
  const count = 10 + Math.floor(Math.random() * 6);
  emit(x, y, color, count, 120, 4, 1 / 0.6);
}

/** Player death: 20-30 cyan particles */
export function emitPlayerDeath(x: number, y: number): void {
  const count = 20 + Math.floor(Math.random() * 11);
  emit(x, y, '#00ffff', count, 160, 5, 1 / 0.8);
}

/** UFO destruction: gold burst */
export function emitUFOExplosion(x: number, y: number): void {
  emit(x, y, '#ffd700', 15, 140, 5, 1 / 0.7);
}

/** Cannon trail: single small cyan particle */
export function emitCannonTrail(x: number, y: number): void {
  if (pool.length >= 500) return;
  pool.push({
    x: x + (Math.random() - 0.5) * 10,
    y: y + 8,
    vx: (Math.random() - 0.5) * 20,
    vy: 20 + Math.random() * 20,
    life: 1,
    decay: 1 / 0.15,
    size: 3,
    color: '#00ffff',
  });
}

/** Bullet trail: single small particle behind bullet */
export function emitBulletTrail(x: number, y: number, color: string): void {
  if (pool.length >= 500) return;
  pool.push({
    x, y,
    vx: (Math.random() - 0.5) * 10,
    vy: (Math.random() - 0.5) * 10,
    life: 1,
    decay: 1 / 0.1,
    size: 2,
    color,
  });
}

/** Power-up collect: 8 particles in power-up color */
export function emitPowerUpCollect(x: number, y: number, color: string): void {
  emit(x, y, color, 8, 150, 5, 1 / 0.5);
}
