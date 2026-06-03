import { describe, it, expect } from 'vitest';

/**
 * Tests for screen blink logic (pure math — no canvas).
 * Spec: "blinking at 2Hz" = 2 full on/off cycles per second.
 * Period = 0.5s → visible 0–0.25s, hidden 0.25–0.5s, visible 0.5–0.75s, etc.
 *
 * Implementation: Math.floor(elapsed * 4) % 2 === 0
 */
function isVisible(elapsed: number): boolean {
  return Math.floor(elapsed * 4) % 2 === 0;
}

describe('Screen blink formula — 2Hz (spec compliant)', () => {
  it('visible at t=0', () => {
    expect(isVisible(0)).toBe(true);
  });

  it('hidden at t=0.25s (2Hz: first half-cycle ends)', () => {
    expect(isVisible(0.25)).toBe(false);
  });

  it('visible at t=0.5s (second cycle starts)', () => {
    expect(isVisible(0.5)).toBe(true);
  });

  it('hidden at t=0.75s', () => {
    expect(isVisible(0.75)).toBe(false);
  });

  it('visible at t=1.0s', () => {
    expect(isVisible(1.0)).toBe(true);
  });

  it('completes two full cycles per second (2Hz)', () => {
    // Count transitions in 1 second at 100 samples
    let transitions = 0;
    let prev = isVisible(0);
    for (let i = 1; i <= 100; i++) {
      const cur = isVisible(i / 100);
      if (cur !== prev) transitions++;
      prev = cur;
    }
    // 2Hz = 4 transitions per second (on→off, off→on, on→off, off→on)
    expect(transitions).toBe(4);
  });
});
