import { describe, it, expect } from 'vitest'
import { splitAsteroid, createAsteroid, SCORE } from './asteroid'

describe('Asteroid — radii', () => {
  it('large asteroid has radius 40', () => {
    const a = createAsteroid({ x: 0, y: 0 }, 'large', 1.0, 500, 350)
    expect(a.radius).toBe(40)
  })

  it('medium asteroid has radius 20', () => {
    const a = createAsteroid({ x: 0, y: 0 }, 'medium', 1.0, 500, 350)
    expect(a.radius).toBe(20)
  })

  it('small asteroid has radius 10', () => {
    const a = createAsteroid({ x: 0, y: 0 }, 'small', 1.0, 500, 350)
    expect(a.radius).toBe(10)
  })
})

describe('Asteroid — splitting', () => {
  it('large splits into 2 medium', () => {
    const large = createAsteroid({ x: 100, y: 100 }, 'large', 1.0, 500, 350)
    const children = splitAsteroid(large, 500, 350, 1.0)
    expect(children).toHaveLength(2)
    children.forEach(c => {
      expect(c.size).toBe('medium')
      expect(c.radius).toBe(20)
    })
  })

  it('medium splits into 2 small', () => {
    const medium = createAsteroid({ x: 100, y: 100 }, 'medium', 1.0, 500, 350)
    const children = splitAsteroid(medium, 500, 350, 1.0)
    expect(children).toHaveLength(2)
    children.forEach(c => {
      expect(c.size).toBe('small')
      expect(c.radius).toBe(10)
    })
  })

  it('small splits into nothing (empty array)', () => {
    const small = createAsteroid({ x: 100, y: 100 }, 'small', 1.0, 500, 350)
    const children = splitAsteroid(small, 500, 350, 1.0)
    expect(children).toHaveLength(0)
  })

  it('split children spawn at parent position', () => {
    const large = createAsteroid({ x: 200, y: 300 }, 'large', 1.0, 500, 350)
    const children = splitAsteroid(large, 500, 350, 1.0)
    children.forEach(c => {
      expect(c.pos.x).toBe(200)
      expect(c.pos.y).toBe(300)
    })
  })
})

describe('Asteroid — scoring', () => {
  it('small asteroid = 100 points', () => {
    expect(SCORE.small).toBe(100)
  })

  it('medium asteroid = 50 points', () => {
    expect(SCORE.medium).toBe(50)
  })

  it('large asteroid = 25 points', () => {
    expect(SCORE.large).toBe(25)
  })
})

describe('Asteroid — vertices', () => {
  it('has 8-12 vertices', () => {
    for (let i = 0; i < 20; i++) {
      const a = createAsteroid({ x: 0, y: 0 }, 'large', 1.0, 500, 350)
      expect(a.vertices.length).toBeGreaterThanOrEqual(8)
      expect(a.vertices.length).toBeLessThanOrEqual(12)
    }
  })

  it('vertex radii are within ±30% of base radius', () => {
    const a = createAsteroid({ x: 0, y: 0 }, 'large', 1.0, 500, 350)
    for (const v of a.vertices) {
      const r = Math.hypot(v.x, v.y)
      expect(r).toBeGreaterThanOrEqual(40 * 0.7 - 0.001)
      expect(r).toBeLessThanOrEqual(40 * 1.3 + 0.001)
    }
  })
})

describe('Asteroid — speed ranges', () => {
  it('large asteroid speed within [40, 80] * speedMult', () => {
    for (let i = 0; i < 30; i++) {
      const a = createAsteroid({ x: 0, y: 0 }, 'large', 1.0, 500, 350)
      const speed = Math.hypot(a.vel.x, a.vel.y)
      expect(speed).toBeGreaterThanOrEqual(40 - 0.001)
      expect(speed).toBeLessThanOrEqual(80 + 0.001)
    }
  })

  it('speed multiplier scales speed', () => {
    const sums: number[] = []
    for (let i = 0; i < 20; i++) {
      const a = createAsteroid({ x: 0, y: 0 }, 'large', 2.0, 500, 350)
      sums.push(Math.hypot(a.vel.x, a.vel.y))
    }
    // All should be in [80, 160] with mult=2
    sums.forEach(s => {
      expect(s).toBeGreaterThanOrEqual(80 - 0.001)
      expect(s).toBeLessThanOrEqual(160 + 0.001)
    })
  })
})
