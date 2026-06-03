export const CANNON_W = 30;
export const CANNON_H = 20;
export const CANNON_Y = 650;
export const CANNON_SPEED = 300;
const BOUNDS_MIN = 20;
const BOUNDS_MAX = 1000 - 20;

export interface Cannon {
  x: number;
  /** fire cooldown remaining ms */
  fireCooldown: number;
  /** invulnerability remaining ms (after respawn) */
  invulTimer: number;
  alive: boolean;
}

export function createCannon(): Cannon {
  return { x: 500, fireCooldown: 0, invulTimer: 0, alive: true };
}

export function updateCannon(c: Cannon, dt: number, left: boolean, right: boolean): void {
  if (left)  c.x -= CANNON_SPEED * dt;
  if (right) c.x += CANNON_SPEED * dt;
  c.x = Math.max(BOUNDS_MIN + CANNON_W / 2, Math.min(BOUNDS_MAX - CANNON_W / 2, c.x));
  if (c.fireCooldown > 0) c.fireCooldown -= dt * 1000;
  if (c.invulTimer > 0)   c.invulTimer   -= dt * 1000;
}

/** Returns true if cannon can fire (and resets cooldown) */
export function tryFire(c: Cannon): boolean {
  if (c.fireCooldown > 0) return false;
  c.fireCooldown = 300;
  return true;
}

export function respawnCannon(c: Cannon): void {
  c.x = 500;
  c.fireCooldown = 0;
  c.invulTimer = 2000;
  c.alive = true;
}

export function isInvulnerable(c: Cannon): boolean {
  return c.invulTimer > 0;
}
