export interface Movable {
  pos: { x: number; y: number };
  vel: { x: number; y: number };
}

export function applyVelocity(e: Movable, dt: number): void {
  e.pos.x += e.vel.x * dt;
  e.pos.y += e.vel.y * dt;
}

export function clampX(x: number, halfW: number, minX = 0, maxX = 1000): number {
  return Math.max(minX + halfW, Math.min(maxX - halfW, x));
}
