import { describe, it, expect } from 'vitest';
import { AudioManager } from '../../src/v3/audio';

describe('AudioManager march tempo', () => {
  it('55 invaders = 1 cycle/sec (1000ms)', () => {
    const am = new AudioManager();
    // Access private marchCycleMs via any cast
    (am as any).updateMarchTempo(55);
    expect((am as any).marchCycleMs).toBeCloseTo(1000, 0);
  });

  it('1 invader = 5 cycles/sec (200ms — capped from spec 8 cps for ear comfort)', () => {
    const am = new AudioManager();
    (am as any).updateMarchTempo(1);
    expect((am as any).marchCycleMs).toBeCloseTo(200, 0);
  });

  it('28 invaders ≈ midpoint, slower than max', () => {
    const am = new AudioManager();
    (am as any).updateMarchTempo(28);
    const cps = 1000 / (am as any).marchCycleMs;
    expect(cps).toBeGreaterThan(1);
    expect(cps).toBeLessThan(5);
  });

  it('tempo increases as invader count decreases', () => {
    const am = new AudioManager();
    (am as any).updateMarchTempo(40);
    const slow = (am as any).marchCycleMs;
    (am as any).updateMarchTempo(10);
    const fast = (am as any).marchCycleMs;
    expect(fast).toBeLessThan(slow);
  });
});
