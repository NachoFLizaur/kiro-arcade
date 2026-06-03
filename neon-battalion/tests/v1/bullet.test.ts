import { describe, it, expect } from 'vitest';
import { createPlayerBullet, createInvaderBullet, updateBullet } from '../../src/v1/entities/bullet';

describe('createPlayerBullet', () => {
  it('moves upward at 500px/s', () => {
    const b = createPlayerBullet(500, 400);
    expect(b.vel.y).toBe(-500);
    expect(b.vel.x).toBe(0);
  });

  it('is owned by player and starts active', () => {
    const b = createPlayerBullet(500, 400);
    expect(b.owner).toBe('player');
    expect(b.active).toBe(true);
  });
});

describe('createInvaderBullet', () => {
  it('moves downward at 250px/s', () => {
    const b = createInvaderBullet(500, 200);
    expect(b.vel.y).toBe(250);
    expect(b.vel.x).toBe(0);
  });

  it('is owned by invader and starts active', () => {
    const b = createInvaderBullet(500, 200);
    expect(b.owner).toBe('invader');
    expect(b.active).toBe(true);
  });
});

describe('updateBullet', () => {
  it('player bullet moves up by speed*dt', () => {
    const b = createPlayerBullet(500, 400);
    updateBullet(b, 0.1);
    expect(b.pos.y).toBeCloseTo(350); // 400 - 500*0.1
  });

  it('invader bullet moves down by speed*dt', () => {
    const b = createInvaderBullet(500, 200);
    updateBullet(b, 0.1);
    expect(b.pos.y).toBeCloseTo(225); // 200 + 250*0.1
  });

  it('player bullet deactivates when above screen (y < -20)', () => {
    const b = createPlayerBullet(500, -15);
    updateBullet(b, 0.016);
    expect(b.active).toBe(false);
  });

  it('invader bullet deactivates when below screen (y > 720)', () => {
    // 250px/s * 0.016s = 4px; start at 718 → 722 > 720 → deactivated
    const b = createInvaderBullet(500, 718);
    updateBullet(b, 0.016);
    expect(b.active).toBe(false);
  });

  it('bullet stays active while on screen', () => {
    const b = createPlayerBullet(500, 400);
    updateBullet(b, 0.016);
    expect(b.active).toBe(true);
  });
});
