import type { BulletOwner, Vec2 } from '../types';

export interface Bullet {
  pos: Vec2;
  vel: Vec2;
  owner: BulletOwner;
  active: boolean;
  /** width px */ w: number;
  /** height px */ h: number;
}

export function createPlayerBullet(x: number, y: number): Bullet {
  return { pos: { x, y }, vel: { x: 0, y: -500 }, owner: 'player', active: true, w: 3, h: 10 };
}

export function createInvaderBullet(x: number, y: number): Bullet {
  return { pos: { x, y }, vel: { x: 0, y: 250 }, owner: 'invader', active: true, w: 3, h: 10 };
}

export function updateBullet(b: Bullet, dt: number): void {
  b.pos.x += b.vel.x * dt;
  b.pos.y += b.vel.y * dt;
  // Deactivate when off screen
  if (b.pos.y < -20 || b.pos.y > 720) b.active = false;
}
