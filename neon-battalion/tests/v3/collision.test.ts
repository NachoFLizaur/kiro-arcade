import { describe, it, expect } from 'vitest';
import { powerUpVsCannon } from '../../src/v3/systems/collision';
import type { PowerUp } from '../../src/v3/types';
import type { Cannon } from '../../src/v3/entities/cannon';

function makeCannon(x: number): Cannon {
  return { x, fireCooldown: 0, invulTimer: 0, alive: true };
}

function makePowerUp(x: number, y: number): PowerUp {
  return { x, y, type: 'RAPID_FIRE', active: true, angle: 0 };
}

describe('powerUpVsCannon', () => {
  it('collects when within 25px radius', () => {
    // cannon at x=500, CANNON_Y=650; powerup at 500,650 → distance 0
    const p = makePowerUp(500, 650);
    expect(powerUpVsCannon(p, makeCannon(500))).toBe(true);
  });

  it('collects at exactly 25px distance', () => {
    const p = makePowerUp(525, 650); // dx=25, dy=0 → dist=25
    expect(powerUpVsCannon(p, makeCannon(500))).toBe(true);
  });

  it('does not collect beyond 25px', () => {
    const p = makePowerUp(526, 650); // dx=26 → dist=26 > 25
    expect(powerUpVsCannon(p, makeCannon(500))).toBe(false);
  });

  it('returns false when power-up inactive', () => {
    const p = makePowerUp(500, 650);
    p.active = false;
    expect(powerUpVsCannon(p, makeCannon(500))).toBe(false);
  });
});
