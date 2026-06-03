import { describe, it, expect } from 'vitest'
import { waveAsteroidCount, waveSpeedMult } from './wave'

describe('Wave — asteroid count', () => {
  it('wave 1 = 4 asteroids', () => {
    expect(waveAsteroidCount(1)).toBe(4)
  })

  it('wave 2 = 6 asteroids', () => {
    expect(waveAsteroidCount(2)).toBe(6)
  })

  it('wave 3 = 8 asteroids', () => {
    expect(waveAsteroidCount(3)).toBe(8)
  })

  it('wave N = 4 + (N-1)*2', () => {
    for (let n = 1; n <= 10; n++) {
      expect(waveAsteroidCount(n)).toBe(4 + (n - 1) * 2)
    }
  })
})

describe('Wave — speed multiplier', () => {
  it('wave 1 = 1.0x', () => {
    expect(waveSpeedMult(1)).toBeCloseTo(1.0)
  })

  it('wave 2 = 1.05x', () => {
    expect(waveSpeedMult(2)).toBeCloseTo(1.05)
  })

  it('wave 11 = 1.5x (cap)', () => {
    expect(waveSpeedMult(11)).toBeCloseTo(1.5)
  })

  it('caps at 1.5x regardless of high wave', () => {
    expect(waveSpeedMult(50)).toBeCloseTo(1.5)
    expect(waveSpeedMult(100)).toBeCloseTo(1.5)
  })

  it('formula: 1.0 + (N-1)*0.05 before cap', () => {
    for (let n = 1; n <= 10; n++) {
      const expected = Math.min(1.0 + (n - 1) * 0.05, 1.5)
      expect(waveSpeedMult(n)).toBeCloseTo(expected)
    }
  })
})
