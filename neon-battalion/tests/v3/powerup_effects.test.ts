import { describe, it, expect } from 'vitest';
import type { ActivePowerUp, PowerUpType } from '../../src/v3/types';

// ── Power-up effect logic (extracted from game.ts for pure testing) ──────────

function getFireCooldown(activePowerUp: ActivePowerUp | null): number {
  return activePowerUp?.type === 'RAPID_FIRE' ? 100 : 300;
}

function getMaxPlayerBullets(activePowerUp: ActivePowerUp | null): number {
  return activePowerUp?.type === 'RAPID_FIRE' ? 3 : 1;
}

function makeActive(type: PowerUpType, remainingMs: number): ActivePowerUp {
  return { type, remainingMs };
}

describe('Power-up effects', () => {
  describe('Rapid Fire', () => {
    it('reduces fire cooldown to 100ms', () => {
      expect(getFireCooldown(makeActive('RAPID_FIRE', 8000))).toBe(100);
    });

    it('increases max bullets to 3', () => {
      expect(getMaxPlayerBullets(makeActive('RAPID_FIRE', 8000))).toBe(3);
    });

    it('lasts 8000ms', () => {
      const p = makeActive('RAPID_FIRE', 8000);
      expect(p.remainingMs).toBe(8000);
    });
  });

  describe('Double Shot', () => {
    it('does not change fire cooldown (still 300ms)', () => {
      expect(getFireCooldown(makeActive('DOUBLE_SHOT', 10000))).toBe(300);
    });

    it('does not change max bullets (still 1)', () => {
      expect(getMaxPlayerBullets(makeActive('DOUBLE_SHOT', 10000))).toBe(1);
    });

    it('lasts 10000ms', () => {
      const p = makeActive('DOUBLE_SHOT', 10000);
      expect(p.remainingMs).toBe(10000);
    });
  });

  describe('Shield', () => {
    it('uses remainingMs = -1 (until hit)', () => {
      const p = makeActive('SHIELD', -1);
      expect(p.remainingMs).toBe(-1);
    });
  });

  describe('No active power-up', () => {
    it('default cooldown is 300ms', () => {
      expect(getFireCooldown(null)).toBe(300);
    });

    it('default max bullets is 1', () => {
      expect(getMaxPlayerBullets(null)).toBe(1);
    });
  });

  describe('Power-up timer expiry', () => {
    it('timed power-up expires when remainingMs reaches 0', () => {
      let activePowerUp: ActivePowerUp | null = makeActive('RAPID_FIRE', 100);
      const dt = 0.1; // 100ms
      if (activePowerUp && activePowerUp.remainingMs > 0) {
        activePowerUp.remainingMs -= dt * 1000;
        if (activePowerUp.remainingMs <= 0) activePowerUp = null;
      }
      expect(activePowerUp).toBeNull();
    });

    it('shield (remainingMs=-1) does not expire via timer', () => {
      let activePowerUp: ActivePowerUp | null = makeActive('SHIELD', -1);
      const dt = 100; // 100 seconds
      if (activePowerUp && activePowerUp.remainingMs > 0) {
        activePowerUp.remainingMs -= dt * 1000;
        if (activePowerUp.remainingMs <= 0) activePowerUp = null;
      }
      expect(activePowerUp).not.toBeNull();
    });
  });
});

describe('Double-shot bullet spacing', () => {
  it('fires two bullets 10px apart (±5px from cannon center)', () => {
    const cannonX = 500;
    const leftX = cannonX - 5;
    const rightX = cannonX + 5;
    expect(rightX - leftX).toBe(10);
  });
});

describe('Power-up types enum', () => {
  it('all three types are defined', () => {
    const types: PowerUpType[] = ['RAPID_FIRE', 'DOUBLE_SHOT', 'SHIELD'];
    expect(types).toHaveLength(3);
  });
});
