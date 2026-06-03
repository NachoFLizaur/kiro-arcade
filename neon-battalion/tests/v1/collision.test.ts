import { describe, it, expect } from 'vitest';
import { bulletVsInvaders, bulletVsCannon, bulletVsBarriers, bulletVsUFO, invaderVsBarriers } from '../../src/v1/systems/collision';
import { createPlayerBullet, createInvaderBullet } from '../../src/v1/entities/bullet';
import type { Invader } from '../../src/v1/entities/invader';
import type { Cannon } from '../../src/v1/entities/cannon';
import { CANNON_Y } from '../../src/v1/entities/cannon';
import { createBarriers } from '../../src/v1/entities/barrier';
import type { UFO } from '../../src/v1/entities/ufo';
import { UFO_Y } from '../../src/v1/entities/ufo';

function makeInvader(x: number, y: number): Invader {
  return { type: 'top', row: 0, col: 0, x, y, alive: true, points: 30 };
}

function makeCannon(x: number): Cannon {
  return { x, fireCooldown: 0, invulTimer: 0, alive: true };
}

function makeUFO(x: number): UFO {
  return { x, vx: 100, active: true, points: 100, spawnTimer: 0 };
}

describe('bulletVsInvaders', () => {
  it('detects hit when bullet overlaps invader', () => {
    const bullet = createPlayerBullet(100, 100);
    const inv = makeInvader(100, 100);
    const hits = bulletVsInvaders([bullet], [inv]);
    expect(hits).toHaveLength(1);
    expect(bullet.active).toBe(false);
    expect(inv.alive).toBe(false);
  });

  it('no hit when bullet is far from invader', () => {
    const bullet = createPlayerBullet(500, 500);
    const inv = makeInvader(100, 100);
    const hits = bulletVsInvaders([bullet], [inv]);
    expect(hits).toHaveLength(0);
    expect(inv.alive).toBe(true);
  });

  it('ignores invader bullets', () => {
    const bullet = createInvaderBullet(100, 100);
    const inv = makeInvader(100, 100);
    const hits = bulletVsInvaders([bullet], [inv]);
    expect(hits).toHaveLength(0);
    expect(inv.alive).toBe(true);
  });

  it('ignores already-dead invaders', () => {
    const bullet = createPlayerBullet(100, 100);
    const inv = makeInvader(100, 100);
    inv.alive = false;
    const hits = bulletVsInvaders([bullet], [inv]);
    expect(hits).toHaveLength(0);
  });
});

describe('bulletVsCannon', () => {
  it('detects hit when invader bullet overlaps cannon', () => {
    const cannon = makeCannon(500);
    // Cannon center is at (500, CANNON_Y). Bullet at same position.
    const bullet = createInvaderBullet(500, CANNON_Y);
    const hits = bulletVsCannon([bullet], cannon);
    expect(hits).toHaveLength(1);
    expect(bullet.active).toBe(false);
  });

  it('no hit when bullet is far from cannon', () => {
    const cannon = makeCannon(500);
    const bullet = createInvaderBullet(100, 100);
    const hits = bulletVsCannon([bullet], cannon);
    expect(hits).toHaveLength(0);
  });

  it('ignores player bullets', () => {
    const cannon = makeCannon(500);
    const bullet = createPlayerBullet(500, CANNON_Y);
    const hits = bulletVsCannon([bullet], cannon);
    expect(hits).toHaveLength(0);
  });
});

describe('bulletVsUFO', () => {
  it('detects hit when player bullet overlaps UFO', () => {
    const ufo = makeUFO(500);
    const bullet = createPlayerBullet(500, UFO_Y);
    const hits = bulletVsUFO([bullet], ufo);
    expect(hits).toHaveLength(1);
    expect(bullet.active).toBe(false);
  });

  it('no hit when UFO is inactive', () => {
    const ufo = makeUFO(500);
    ufo.active = false;
    const bullet = createPlayerBullet(500, UFO_Y);
    const hits = bulletVsUFO([bullet], ufo);
    expect(hits).toHaveLength(0);
  });

  it('ignores invader bullets vs UFO', () => {
    const ufo = makeUFO(500);
    const bullet = createInvaderBullet(500, UFO_Y);
    const hits = bulletVsUFO([bullet], ufo);
    expect(hits).toHaveLength(0);
  });
});

describe('bulletVsBarriers', () => {
  it('deactivates bullet and destroys block on hit', () => {
    const barriers = createBarriers();
    // Barrier 0 top-left block: x≈110, y=560 (zone 0 center = 125, barrier x = 125-40=85)
    const b0 = barriers[0];
    // Hit the top-left block of barrier 0
    const bullet = createPlayerBullet(b0.x + 2, b0.y + 2);
    bulletVsBarriers([bullet], barriers);
    expect(bullet.active).toBe(false);
  });

  it('does not deactivate bullet when missing all barriers', () => {
    const barriers = createBarriers();
    const bullet = createPlayerBullet(0, 0); // far from barriers
    bulletVsBarriers([bullet], barriers);
    expect(bullet.active).toBe(true);
  });
});

describe('invaderVsBarriers', () => {
  it('destroys barrier blocks when invader overlaps', () => {
    const barriers = createBarriers();
    const b0 = barriers[0];
    // Count alive blocks before
    const before = b0.blocks.filter(Boolean).length;
    // Place invader at barrier top-left area
    const inv = makeInvader(b0.x + 10, b0.y + 2);
    invaderVsBarriers([inv], barriers);
    const after = b0.blocks.filter(Boolean).length;
    expect(after).toBeLessThan(before);
  });

  it('ignores dead invaders', () => {
    const barriers = createBarriers();
    const b0 = barriers[0];
    const before = b0.blocks.filter(Boolean).length;
    const inv = makeInvader(b0.x + 10, b0.y + 2);
    inv.alive = false;
    invaderVsBarriers([inv], barriers);
    expect(b0.blocks.filter(Boolean).length).toBe(before);
  });
});
