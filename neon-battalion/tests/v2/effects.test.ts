import { describe, it, expect } from 'vitest';
import { createEffects, startShake, updateEffects } from '../../src/v2/effects';

describe('Effects — createEffects', () => {
  it('initializes with zero shake and scanOffset', () => {
    const fx = createEffects();
    expect(fx.shakeIntensity).toBe(0);
    expect(fx.shakeDuration).toBe(0);
    expect(fx.scanOffset).toBe(0);
  });
});

describe('Effects — startShake', () => {
  it('sets shakeIntensity to 8px (spec: 8px)', () => {
    const fx = createEffects();
    startShake(fx);
    expect(fx.shakeIntensity).toBe(8);
  });

  it('sets shakeDuration to 300ms (spec: 300ms decay)', () => {
    const fx = createEffects();
    startShake(fx);
    expect(fx.shakeDuration).toBe(300);
  });
});

describe('Effects — updateEffects shake decay', () => {
  it('decays shakeIntensity linearly to 0 over 300ms', () => {
    const fx = createEffects();
    startShake(fx);

    // After 150ms (dt=0.15s): shakeDuration = 300 - 150 = 150ms
    // shakeIntensity = 8 * (150/300) = 4
    updateEffects(fx, 0.15);
    expect(fx.shakeIntensity).toBeCloseTo(4, 1);
    expect(fx.shakeDuration).toBeCloseTo(150, 1);
  });

  it('reaches zero intensity after full 300ms', () => {
    const fx = createEffects();
    startShake(fx);
    updateEffects(fx, 0.3); // exactly 300ms
    expect(fx.shakeIntensity).toBe(0);
    expect(fx.shakeDuration).toBeLessThanOrEqual(0);
  });

  it('does not go negative after overshoot', () => {
    const fx = createEffects();
    startShake(fx);
    updateEffects(fx, 1.0); // 1000ms >> 300ms
    expect(fx.shakeIntensity).toBe(0);
  });

  it('intensity at 75ms is ~6px (75% of 300ms remaining)', () => {
    const fx = createEffects();
    startShake(fx);
    updateEffects(fx, 0.075); // 75ms
    // shakeDuration = 300 - 75 = 225ms; intensity = 8 * (225/300) = 6
    expect(fx.shakeIntensity).toBeCloseTo(6, 1);
  });
});

describe('Effects — scanOffset', () => {
  it('advances scanOffset with dt', () => {
    const fx = createEffects();
    updateEffects(fx, 0.1); // 30px/s * 0.1s = 3px, mod 3 = 0
    // scanOffset = (0 + 30*0.1) % 3 = 3 % 3 = 0
    expect(fx.scanOffset).toBeCloseTo(0, 5);
  });

  it('wraps scanOffset at 3 (spec: scan lines every 3px)', () => {
    const fx = createEffects();
    updateEffects(fx, 0.05); // 30*0.05 = 1.5px
    expect(fx.scanOffset).toBeCloseTo(1.5, 5);
    updateEffects(fx, 0.05); // another 1.5px → total 3.0 → mod 3 = 0
    expect(fx.scanOffset).toBeCloseTo(0, 5);
  });

  it('increases monotonically within one cycle', () => {
    const fx = createEffects();
    updateEffects(fx, 0.01);
    const first = fx.scanOffset;
    updateEffects(fx, 0.01);
    const second = fx.scanOffset;
    // Both are < 3 and second > first (no wrap yet at 0.02s * 30 = 0.6px)
    expect(second).toBeGreaterThan(first);
  });
});
