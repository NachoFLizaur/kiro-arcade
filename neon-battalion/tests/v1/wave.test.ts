import { describe, it, expect } from 'vitest';
import { getWaveConfig } from '../../src/v1/systems/wave';

describe('getWaveConfig', () => {
  it('wave 1: baseY=80, baseSpeed=40, fireInterval=1500ms', () => {
    const cfg = getWaveConfig(1);
    expect(cfg.baseY).toBe(80);
    expect(cfg.baseSpeed).toBeCloseTo(40);
    expect(cfg.fireInterval).toBe(1500);
  });

  it('wave 2: baseY=100, baseSpeed=44, fireInterval=1400ms', () => {
    const cfg = getWaveConfig(2);
    expect(cfg.baseY).toBe(100);
    expect(cfg.baseSpeed).toBeCloseTo(44);
    expect(cfg.fireInterval).toBe(1400);
  });

  it('wave 3: baseY=120, baseSpeed≈48.4, fireInterval=1300ms', () => {
    const cfg = getWaveConfig(3);
    expect(cfg.baseY).toBe(120);
    expect(cfg.baseSpeed).toBeCloseTo(48.4);
    expect(cfg.fireInterval).toBe(1300);
  });

  it('baseY caps at 200 (wave 8 would be 220 without cap)', () => {
    // wave 8: 80 + 7*20 = 220 → capped at 200
    expect(getWaveConfig(8).baseY).toBe(200);
    expect(getWaveConfig(7).baseY).toBe(200); // 80+6*20=200 exactly
  });

  it('baseY = 80 + (N-1)*20 for waves 1-7', () => {
    for (let w = 1; w <= 7; w++) {
      expect(getWaveConfig(w).baseY).toBe(80 + (w - 1) * 20);
    }
  });

  it('baseSpeed = 40 * 1.1^(N-1)', () => {
    for (let w = 1; w <= 5; w++) {
      expect(getWaveConfig(w).baseSpeed).toBeCloseTo(40 * Math.pow(1.1, w - 1));
    }
  });

  it('fireInterval = max(500, 1500 - (N-1)*100)', () => {
    expect(getWaveConfig(1).fireInterval).toBe(1500);
    expect(getWaveConfig(11).fireInterval).toBe(500); // 1500-1000=500
    expect(getWaveConfig(12).fireInterval).toBe(500); // clamped
    expect(getWaveConfig(20).fireInterval).toBe(500); // clamped
  });
});
