import { describe, it, expect } from 'vitest';
import { AudioManager } from '../../src/v3/audio';

describe('AudioManager — method contract', () => {
  it('has all 12 required methods', () => {
    const am = new AudioManager();
    const required = [
      'init', 'updateMarchTempo', 'startMarch', 'stopMarch',
      'playShoot', 'playInvaderExplosion', 'playPlayerDeath',
      'startUFO', 'stopUFO', 'playWaveClear', 'playPowerUp', 'playShieldBreak',
    ];
    for (const method of required) {
      expect(typeof (am as Record<string, unknown>)[method], `method ${method}`).toBe('function');
    }
  });

  it('does NOT create AudioContext before init() is called', () => {
    const am = new AudioManager();
    // ctx is private; access via any cast
    expect((am as Record<string, unknown>).ctx).toBeNull();
  });

  it('creates AudioContext only after init() is called', () => {
    // We can't call init() in a test environment (no Web Audio API),
    // but we can verify the guard: ctx starts null and init() sets it.
    // Mock AudioContext to avoid browser dependency.
    const original = (globalThis as Record<string, unknown>).AudioContext;
    let constructed = false;
    (globalThis as Record<string, unknown>).AudioContext = class {
      destination = {};
      currentTime = 0;
      sampleRate = 44100;
      constructor() { constructed = true; }
      createGain() {
        return {
          gain: { setValueAtTime: () => {}, value: 1 },
          connect: () => {},
        };
      }
    };

    const am = new AudioManager();
    expect(constructed).toBe(false); // not created yet
    am.init();
    expect(constructed).toBe(true);  // created after init()

    // Calling init() again is idempotent
    constructed = false;
    am.init();
    expect(constructed).toBe(false); // not created again

    (globalThis as Record<string, unknown>).AudioContext = original;
  });
});

describe('AudioManager — heartbeat tempo formula', () => {
  it('55 invaders → 1 cycle/sec (marchCycleMs = 1000)', () => {
    const am = new AudioManager();
    am.updateMarchTempo(55);
    expect((am as Record<string, unknown>).marchCycleMs).toBeCloseTo(1000, 0);
  });

  it('1 invader → 5 cycles/sec (marchCycleMs = 200, capped from spec 8 for ear comfort)', () => {
    const am = new AudioManager();
    am.updateMarchTempo(1);
    expect((am as Record<string, unknown>).marchCycleMs).toBeCloseTo(200, 0);
  });

  it('quadratic ease-in: 28 invaders ≈ 2.0 cycles/sec (slow most of the wave)', () => {
    const am = new AudioManager();
    am.updateMarchTempo(28);
    const cps = 1000 / ((am as Record<string, unknown>).marchCycleMs as number);
    // Eased: killedFrac = 1 - 27/54 = 0.5; eased = 0.25; cps = 1 + 4*0.25 = 2.0
    expect(cps).toBeCloseTo(2.0, 1);
  });

  it('eased curve stays slow until late game (10 invaders ≈ 3.78 cps)', () => {
    const am = new AudioManager();
    am.updateMarchTempo(10);
    const cps = 1000 / ((am as Record<string, unknown>).marchCycleMs as number);
    // killedFrac = 1 - 9/54 ≈ 0.833; eased ≈ 0.694; cps ≈ 1 + 4*0.694 ≈ 3.78
    expect(cps).toBeCloseTo(3.78, 1);
  });

  it('tempo is strictly faster with fewer invaders', () => {
    const am = new AudioManager();
    am.updateMarchTempo(50);
    const slow = (am as Record<string, unknown>).marchCycleMs as number;
    am.updateMarchTempo(5);
    const fast = (am as Record<string, unknown>).marchCycleMs as number;
    expect(fast).toBeLessThan(slow);
  });
});
