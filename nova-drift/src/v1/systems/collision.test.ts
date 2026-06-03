import { describe, it, expect } from 'vitest'

// Circle collision logic extracted from collision.ts
function circle(
  p1: { x: number; y: number }, r1: number,
  p2: { x: number; y: number }, r2: number,
): boolean {
  const dx = p1.x - p2.x, dy = p1.y - p2.y
  return dx * dx + dy * dy < (r1 + r2) * (r1 + r2)
}

describe('Collision — circle overlap', () => {
  it('detects overlapping circles', () => {
    expect(circle({ x: 0, y: 0 }, 5, { x: 8, y: 0 }, 5)).toBe(true)
  })

  it('returns false for non-overlapping circles', () => {
    expect(circle({ x: 0, y: 0 }, 5, { x: 11, y: 0 }, 5)).toBe(false)
  })

  it('exactly touching circles (boundary) returns false (strict <)', () => {
    // dx=10, r1+r2=10 → dx²=100, (r1+r2)²=100 → NOT < so false
    expect(circle({ x: 0, y: 0 }, 5, { x: 10, y: 0 }, 5)).toBe(false)
  })

  it('same position always collides', () => {
    expect(circle({ x: 100, y: 100 }, 1, { x: 100, y: 100 }, 1)).toBe(true)
  })

  it('bullet (r=3) vs large asteroid (r=40)', () => {
    expect(circle({ x: 0, y: 0 }, 3, { x: 42, y: 0 }, 40)).toBe(true)
    expect(circle({ x: 0, y: 0 }, 3, { x: 44, y: 0 }, 40)).toBe(false)
  })

  it('ship (r=12) vs medium asteroid (r=20)', () => {
    expect(circle({ x: 0, y: 0 }, 12, { x: 30, y: 0 }, 20)).toBe(true)
    expect(circle({ x: 0, y: 0 }, 12, { x: 33, y: 0 }, 20)).toBe(false)
  })

  it('diagonal overlap detected correctly', () => {
    // centers at (0,0) and (3,4) → dist=5, r1+r2=6 → collides
    expect(circle({ x: 0, y: 0 }, 3, { x: 3, y: 4 }, 3)).toBe(true)
    // dist=5, r1+r2=4 → no collision
    expect(circle({ x: 0, y: 0 }, 2, { x: 3, y: 4 }, 2)).toBe(false)
  })
})
