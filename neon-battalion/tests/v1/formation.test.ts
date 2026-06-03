import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createFormation, updateFormation, onInvaderKilled, allDead, anyInvaderReachedPlayer } from '../../src/v1/entities/formation';

describe('createFormation', () => {
  it('creates 55 invaders (5 rows × 11 cols)', () => {
    const f = createFormation(1, 1500);
    expect(f.invaders).toHaveLength(55);
  });

  it('all invaders start alive', () => {
    const f = createFormation(1, 1500);
    expect(f.invaders.every(i => i.alive)).toBe(true);
  });

  it('top row (row 0) invaders have 30 points', () => {
    const f = createFormation(1, 1500);
    const topRow = f.invaders.filter(i => i.row === 0);
    expect(topRow).toHaveLength(11);
    expect(topRow.every(i => i.points === 30)).toBe(true);
  });

  it('middle rows (1-2) invaders have 20 points', () => {
    const f = createFormation(1, 1500);
    const midRows = f.invaders.filter(i => i.row === 1 || i.row === 2);
    expect(midRows).toHaveLength(22);
    expect(midRows.every(i => i.points === 20)).toBe(true);
  });

  it('bottom rows (3-4) invaders have 10 points', () => {
    const f = createFormation(1, 1500);
    const botRows = f.invaders.filter(i => i.row === 3 || i.row === 4);
    expect(botRows).toHaveLength(22);
    expect(botRows.every(i => i.points === 10)).toBe(true);
  });

  it('wave 1 top row starts at y=80', () => {
    const f = createFormation(1, 1500);
    const topRow = f.invaders.filter(i => i.row === 0);
    expect(topRow.every(i => i.y === 80)).toBe(true);
  });

  it('wave 3 top row starts at y=120', () => {
    const f = createFormation(3, 1300);
    const topRow = f.invaders.filter(i => i.row === 0);
    expect(topRow.every(i => i.y === 120)).toBe(true);
  });

  it('baseY caps at 200 for high waves', () => {
    const f = createFormation(10, 500);
    expect(f.baseY).toBe(200);
  });

  it('starts moving right (vx > 0)', () => {
    const f = createFormation(1, 1500);
    expect(f.vx).toBeGreaterThan(0);
  });
});

describe('allDead', () => {
  it('returns false when all invaders alive', () => {
    const f = createFormation(1, 1500);
    expect(allDead(f)).toBe(false);
  });

  it('returns true only when all invaders dead', () => {
    const f = createFormation(1, 1500);
    f.invaders.forEach(i => { i.alive = false; });
    expect(allDead(f)).toBe(true);
  });

  it('returns false when one invader still alive', () => {
    const f = createFormation(1, 1500);
    f.invaders.forEach(i => { i.alive = false; });
    f.invaders[0].alive = true;
    expect(allDead(f)).toBe(false);
  });
});

describe('anyInvaderReachedPlayer', () => {
  it('returns false when all invaders are high up', () => {
    const f = createFormation(1, 1500);
    expect(anyInvaderReachedPlayer(f)).toBe(false);
  });

  it('returns true when an invader y + half-height >= 630', () => {
    const f = createFormation(1, 1500);
    // INVADER_H = 24, so y + 12 >= 630 → y >= 618
    f.invaders[0].y = 618; // exactly at boundary
    expect(anyInvaderReachedPlayer(f)).toBe(true);
  });

  it('returns false for dead invaders even if at player row', () => {
    const f = createFormation(1, 1500);
    f.invaders[0].y = 700;
    f.invaders[0].alive = false;
    expect(anyInvaderReachedPlayer(f)).toBe(false);
  });
});

describe('onInvaderKilled speed increase', () => {
  it('increases speed by 5% per kill (compounding)', () => {
    const f = createFormation(1, 1500);
    const initial = f.vx; // 40
    onInvaderKilled(f);
    expect(f.vx).toBeCloseTo(initial * 1.05);
    onInvaderKilled(f);
    expect(f.vx).toBeCloseTo(initial * 1.05 * 1.05);
  });

  it('preserves direction when moving left', () => {
    const f = createFormation(1, 1500);
    f.vx = -40;
    onInvaderKilled(f);
    expect(f.vx).toBeCloseTo(-42); // -40 * 1.05
  });
});

describe('updateFormation march and drop', () => {
  beforeEach(() => { vi.spyOn(Math, 'random').mockReturnValue(0); });
  afterEach(() => { vi.restoreAllMocks(); });

  it('moves invaders right each frame', () => {
    const f = createFormation(1, 1500);
    const initialX = f.invaders[0].x;
    updateFormation(f, 0.016, []);
    expect(f.invaders[0].x).toBeGreaterThan(initialX);
  });

  it('reverses direction and drops when rightmost invader hits right edge', () => {
    const f = createFormation(1, 1500);
    // Push all invaders to near the right edge
    const rightEdge = 1000 - 20; // EDGE_MARGIN = 20
    f.invaders.forEach(i => { i.x = rightEdge - 1; }); // just inside
    const initialY = f.invaders[0].y;
    const initialVx = f.vx; // positive

    // One update should trigger the reversal
    updateFormation(f, 0.016, []);
    expect(f.vx).toBeLessThan(0); // reversed
    expect(f.invaders[0].y).toBeGreaterThan(initialY); // dropped
    void initialVx;
  });

  it('reverses direction and drops when leftmost invader hits left edge', () => {
    const f = createFormation(1, 1500);
    f.vx = -40; // moving left
    f.invaders.forEach(i => { i.x = 20; }); // at left edge
    const initialY = f.invaders[0].y;
    updateFormation(f, 0.016, []);
    expect(f.vx).toBeGreaterThan(0); // reversed to right
    expect(f.invaders[0].y).toBeGreaterThan(initialY);
  });
});
