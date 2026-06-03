import { describe, it, expect } from 'vitest';
import { createBarriers, damageAt, BARRIER_Y } from '../../src/v1/entities/barrier';

describe('createBarriers', () => {
  it('creates exactly 4 barriers', () => {
    expect(createBarriers()).toHaveLength(4);
  });

  it('each barrier is at y=560', () => {
    const barriers = createBarriers();
    for (const b of barriers) {
      expect(b.y).toBe(BARRIER_Y);
    }
  });

  it('each barrier has 320 blocks (20×16)', () => {
    const barriers = createBarriers();
    for (const b of barriers) {
      expect(b.blocks).toHaveLength(320);
    }
  });

  it('arch shape: bottom-center blocks are missing (cutout)', () => {
    const barriers = createBarriers();
    const b = barriers[0];
    const COLS = 20;
    const ROWS = 16;
    // Cutout: bottom 5 rows (rows 11-15), cols 6-13
    for (let r = ROWS - 5; r < ROWS; r++) {
      for (let c = 6; c < 14; c++) {
        expect(b.blocks[r * COLS + c]).toBe(false);
      }
    }
  });

  it('top rows are fully filled', () => {
    const barriers = createBarriers();
    const b = barriers[0];
    const COLS = 20;
    // Top 11 rows should all be true
    for (let r = 0; r < 11; r++) {
      for (let c = 0; c < COLS; c++) {
        expect(b.blocks[r * COLS + c]).toBe(true);
      }
    }
  });

  it('barriers are evenly spaced horizontally', () => {
    const barriers = createBarriers();
    // Zone width = 250, centers at 125, 375, 625, 875
    // barrier x = center - 40 (BARRIER_W/2 = 80/2)
    const expectedCenters = [125, 375, 625, 875];
    for (let i = 0; i < 4; i++) {
      const center = barriers[i].x + 40; // x + BARRIER_W/2
      expect(center).toBeCloseTo(expectedCenters[i], 0);
    }
  });
});

describe('damageAt', () => {
  it('destroys blocks within radius', () => {
    const barriers = createBarriers();
    const b = barriers[0];
    // Hit the top-left block center: (b.x + 2, b.y + 2)
    const before = b.blocks.filter(Boolean).length;
    const hit = damageAt(b, b.x + 2, b.y + 2, 4);
    expect(hit).toBe(true);
    expect(b.blocks.filter(Boolean).length).toBeLessThan(before);
  });

  it('returns false when no blocks hit', () => {
    const barriers = createBarriers();
    const b = barriers[0];
    const hit = damageAt(b, 0, 0, 1); // far from barrier
    expect(hit).toBe(false);
  });

  it('does not destroy already-destroyed blocks', () => {
    const barriers = createBarriers();
    const b = barriers[0];
    // Destroy a block
    damageAt(b, b.x + 2, b.y + 2, 4);
    const after1 = b.blocks.filter(Boolean).length;
    // Hit same spot again
    damageAt(b, b.x + 2, b.y + 2, 4);
    const after2 = b.blocks.filter(Boolean).length;
    expect(after2).toBe(after1); // no additional destruction
  });
});
