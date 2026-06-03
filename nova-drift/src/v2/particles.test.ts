import { describe, it, expect } from 'vitest'
import type { Particle } from './particles'
import { emitExplosion, emitThrust, updateParticles } from './particles'

function makeParticles(): Particle[] { return [] }

describe('emitExplosion', () => {
  it('emits correct count per size', () => {
    const p = makeParticles()
    emitExplosion(p, 0, 0, 'large')
    expect(p.length).toBe(16)
    const m = makeParticles()
    emitExplosion(m, 0, 0, 'medium')
    expect(m.length).toBe(10)
    const s = makeParticles()
    emitExplosion(s, 0, 0, 'small')
    expect(s.length).toBe(6)
  })

  it('sets maxLife = life on creation', () => {
    const p = makeParticles()
    emitExplosion(p, 50, 50, 'medium')
    for (const particle of p) {
      expect(particle.maxLife).toBe(particle.life)
      expect(particle.life).toBeGreaterThan(0)
    }
  })

  it('assigns only valid palette colors', () => {
    const valid = new Set(['#ff00ff', '#8b5cf6', '#ff1493', '#ffffff'])
    const p = makeParticles()
    emitExplosion(p, 0, 0, 'large')
    for (const particle of p) expect(valid.has(particle.color)).toBe(true)
  })

  it('does not exceed MAX_PARTICLES (200)', () => {
    const p = makeParticles()
    for (let i = 0; i < 20; i++) emitExplosion(p, 0, 0, 'large')
    expect(p.length).toBeLessThanOrEqual(200)
  })

  it('large particles are bigger than small particles', () => {
    const large = makeParticles(); emitExplosion(large, 0, 0, 'large')
    const small = makeParticles(); emitExplosion(small, 0, 0, 'small')
    expect(large[0].size).toBeGreaterThan(small[0].size)
  })
})

describe('emitThrust', () => {
  it('emits exactly one particle', () => {
    const p = makeParticles()
    emitThrust(p, 100, 100, 0)
    expect(p.length).toBe(1)
  })

  it('uses cyan or magenta color', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 50; i++) {
      const p = makeParticles()
      emitThrust(p, 0, 0, 0)
      seen.add(p[0].color)
    }
    expect(seen.has('#00ffff') || seen.has('#ff00ff')).toBe(true)
  })

  it('does not emit when at MAX_PARTICLES', () => {
    const p = makeParticles()
    for (let i = 0; i < 200; i++) {
      emitThrust(p, 0, 0, 0)
    }
    const count = p.length
    emitThrust(p, 0, 0, 0)
    expect(p.length).toBe(count) // capped at 200
  })
})

describe('updateParticles', () => {
  it('moves particles by velocity * dt', () => {
    const p = makeParticles()
    emitThrust(p, 0, 0, 0)
    const px = p[0]
    px.vx = 100; px.vy = 50
    px.x = 0; px.y = 0
    updateParticles(p, 0.016)
    expect(px.x).toBeCloseTo(1.6)
    expect(px.y).toBeCloseTo(0.8)
  })

  it('decrements life by dt', () => {
    const p = makeParticles()
    emitThrust(p, 0, 0, 0)
    const before = p[0].life
    updateParticles(p, 0.1)
    expect(p[0].life).toBeCloseTo(before - 0.1)
  })

  it('removes particle when life reaches 0', () => {
    const p = makeParticles()
    emitThrust(p, 0, 0, 0)
    p[0].life = 0.01
    updateParticles(p, 0.05)
    expect(p.length).toBe(0)
  })

  it('alpha ratio (life/maxLife) starts at 1 and decreases', () => {
    const p = makeParticles()
    emitExplosion(p, 0, 0, 'small')
    const particle = p[0]
    expect(particle.life / particle.maxLife).toBeCloseTo(1)
    updateParticles(p, 0.05)
    expect(particle.life / particle.maxLife).toBeLessThan(1)
  })
})
