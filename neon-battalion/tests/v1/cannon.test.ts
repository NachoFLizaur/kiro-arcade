import { describe, it, expect } from 'vitest';
import { createCannon, updateCannon, tryFire, respawnCannon, isInvulnerable } from '../../src/v1/entities/cannon';

const CANVAS_W = 1000;
const BOUNDS_MIN = 20;
const BOUNDS_MAX = CANVAS_W - 20;
const CANNON_W = 30;

describe('createCannon', () => {
  it('starts at center x=500', () => {
    expect(createCannon().x).toBe(500);
  });

  it('starts with no cooldown and no invulnerability', () => {
    const c = createCannon();
    expect(c.fireCooldown).toBe(0);
    expect(c.invulTimer).toBe(0);
  });
});

describe('updateCannon movement bounds', () => {
  it('clamps to left bound (20 + halfW)', () => {
    const c = createCannon();
    c.x = 0;
    updateCannon(c, 1, true, false); // move left for 1 second
    expect(c.x).toBe(BOUNDS_MIN + CANNON_W / 2); // 20 + 15 = 35
  });

  it('clamps to right bound (980 - halfW)', () => {
    const c = createCannon();
    c.x = CANVAS_W;
    updateCannon(c, 1, false, true); // move right for 1 second
    expect(c.x).toBe(BOUNDS_MAX - CANNON_W / 2); // 980 - 15 = 965
  });

  it('moves left at 300px/s', () => {
    const c = createCannon();
    c.x = 500;
    updateCannon(c, 0.1, true, false);
    expect(c.x).toBeCloseTo(470); // 500 - 300*0.1
  });

  it('moves right at 300px/s', () => {
    const c = createCannon();
    c.x = 500;
    updateCannon(c, 0.1, false, true);
    expect(c.x).toBeCloseTo(530); // 500 + 300*0.1
  });
});

describe('tryFire cooldown', () => {
  it('allows fire when cooldown is 0', () => {
    const c = createCannon();
    expect(tryFire(c)).toBe(true);
    expect(c.fireCooldown).toBe(300);
  });

  it('blocks fire when cooldown > 0', () => {
    const c = createCannon();
    tryFire(c); // sets cooldown to 300ms
    expect(tryFire(c)).toBe(false);
  });

  it('allows fire again after 300ms cooldown elapses', () => {
    const c = createCannon();
    tryFire(c);
    updateCannon(c, 0.3, false, false); // 300ms passes
    expect(tryFire(c)).toBe(true);
  });

  it('does not allow fire at 299ms (just before cooldown expires)', () => {
    const c = createCannon();
    tryFire(c);
    updateCannon(c, 0.299, false, false);
    expect(tryFire(c)).toBe(false);
  });
});

describe('invulnerability', () => {
  it('respawn sets invulTimer to 2000ms', () => {
    const c = createCannon();
    respawnCannon(c);
    expect(c.invulTimer).toBe(2000);
    expect(isInvulnerable(c)).toBe(true);
  });

  it('invulTimer counts down with dt', () => {
    const c = createCannon();
    respawnCannon(c);
    updateCannon(c, 1, false, false); // 1 second
    expect(c.invulTimer).toBeCloseTo(1000);
    expect(isInvulnerable(c)).toBe(true);
  });

  it('isInvulnerable returns false after timer expires', () => {
    const c = createCannon();
    respawnCannon(c);
    updateCannon(c, 2, false, false); // 2 seconds
    expect(isInvulnerable(c)).toBe(false);
  });
});
