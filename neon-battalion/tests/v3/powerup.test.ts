import { describe, it, expect } from 'vitest';
import { createPowerUp, updatePowerUp } from '../../src/v3/entities/powerup';

describe('PowerUp entity', () => {
  it('creates with a valid type', () => {
    const p = createPowerUp(100, 50);
    expect(['RAPID_FIRE', 'DOUBLE_SHOT', 'SHIELD']).toContain(p.type);
    expect(p.active).toBe(true);
    expect(p.x).toBe(100);
    expect(p.y).toBe(50);
    expect(p.angle).toBe(0);
  });

  it('falls downward at 30px/s', () => {
    const p = createPowerUp(100, 50);
    updatePowerUp(p, 1);
    expect(p.y).toBe(80); // 50 + 30*1
  });

  it('rotates at 45°/s (π/4 rad/s)', () => {
    const p = createPowerUp(100, 50);
    updatePowerUp(p, 1);
    expect(p.angle).toBeCloseTo(Math.PI / 4);
  });

  it('deactivates when y > 700', () => {
    const p = createPowerUp(100, 680);
    updatePowerUp(p, 1); // y = 710
    expect(p.active).toBe(false);
  });

  it('stays active while y <= 700', () => {
    const p = createPowerUp(100, 669);
    updatePowerUp(p, 1); // y = 699
    expect(p.active).toBe(true);
  });
});
