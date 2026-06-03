import type { Bullet } from '../entities/bullet';
import type { Invader } from '../entities/invader';
import { INVADER_W, INVADER_H } from '../entities/invader';
import type { Cannon } from '../entities/cannon';
import { CANNON_W, CANNON_H, CANNON_Y } from '../entities/cannon';
import type { Barrier } from '../entities/barrier';
import { damageAt } from '../entities/barrier';
import type { UFO } from '../entities/ufo';
import { UFO_W, UFO_H, UFO_Y } from '../entities/ufo';
import type { PowerUp } from '../types';

function aabbOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function bulletAABB(b: Bullet): [number, number, number, number] {
  return [b.pos.x - b.w / 2, b.pos.y - b.h / 2, b.w, b.h];
}

export interface BulletInvaderHit { bullet: Bullet; invader: Invader; }
export interface BulletCannonHit  { bullet: Bullet; }
export interface BulletUFOHit     { bullet: Bullet; }

export function bulletVsInvaders(bullets: Bullet[], invaders: Invader[]): BulletInvaderHit[] {
  const hits: BulletInvaderHit[] = [];
  for (const b of bullets) {
    if (!b.active || b.owner !== 'player') continue;
    const [bx, by, bw, bh] = bulletAABB(b);
    for (const inv of invaders) {
      if (!inv.alive) continue;
      if (aabbOverlap(bx, by, bw, bh, inv.x - INVADER_W / 2, inv.y - INVADER_H / 2, INVADER_W, INVADER_H)) {
        hits.push({ bullet: b, invader: inv });
        b.active = false;
        inv.alive = false;
        break;
      }
    }
  }
  return hits;
}

export function bulletVsCannon(bullets: Bullet[], cannon: Cannon): BulletCannonHit[] {
  const hits: BulletCannonHit[] = [];
  const cx = cannon.x - CANNON_W / 2;
  const cy = CANNON_Y - CANNON_H / 2;
  for (const b of bullets) {
    if (!b.active || b.owner !== 'invader') continue;
    const [bx, by, bw, bh] = bulletAABB(b);
    if (aabbOverlap(bx, by, bw, bh, cx, cy, CANNON_W, CANNON_H)) {
      hits.push({ bullet: b });
      b.active = false;
    }
  }
  return hits;
}

export function bulletVsBarriers(bullets: Bullet[], barriers: Barrier[]): void {
  for (const b of bullets) {
    if (!b.active) continue;
    for (const barrier of barriers) {
      if (damageAt(barrier, b.pos.x, b.pos.y, b.w)) {
        b.active = false;
        break;
      }
    }
  }
}

export function bulletVsUFO(bullets: Bullet[], ufo: UFO): BulletUFOHit[] {
  if (!ufo.active) return [];
  const hits: BulletUFOHit[] = [];
  const ux = ufo.x - UFO_W / 2;
  const uy = UFO_Y - UFO_H / 2;
  for (const b of bullets) {
    if (!b.active || b.owner !== 'player') continue;
    const [bx, by, bw, bh] = bulletAABB(b);
    if (aabbOverlap(bx, by, bw, bh, ux, uy, UFO_W, UFO_H)) {
      hits.push({ bullet: b });
      b.active = false;
    }
  }
  return hits;
}

export function invaderVsBarriers(invaders: Invader[], barriers: Barrier[]): void {
  for (const inv of invaders) {
    if (!inv.alive) continue;
    for (const barrier of barriers) {
      damageAt(barrier, inv.x, inv.y, INVADER_W / 2);
    }
  }
}

/** Returns true if cannon collected the power-up (25px radius) */
export function powerUpVsCannon(powerUp: PowerUp, cannon: Cannon): boolean {
  if (!powerUp.active) return false;
  const dx = powerUp.x - cannon.x;
  const dy = powerUp.y - CANNON_Y;
  return dx * dx + dy * dy <= 25 * 25;
}
