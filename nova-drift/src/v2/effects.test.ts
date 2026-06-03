import { describe, it, expect } from 'vitest'
import type { ScreenShake } from './effects'
import { triggerShake, updateShake } from './effects'

function makeShake(): ScreenShake { return { magnitude: 0, duration: 0 } }

describe('triggerShake', () => {
  it('sets magnitude and duration when idle', () => {
    const s = makeShake()
    triggerShake(s, 8, 0.25)
    expect(s.magnitude).toBe(8)
    expect(s.duration).toBe(0.25)
  })

  it('only overrides when new magnitude is greater', () => {
    const s = makeShake()
    triggerShake(s, 8, 0.25)
    triggerShake(s, 4, 0.5)
    expect(s.magnitude).toBe(8) // not overridden
  })

  it('overrides when new magnitude is greater', () => {
    const s = makeShake()
    triggerShake(s, 4, 0.25)
    triggerShake(s, 8, 0.5)
    expect(s.magnitude).toBe(8)
    expect(s.duration).toBe(0.5)
  })
})

describe('updateShake', () => {
  it('decrements duration by dt', () => {
    const s = makeShake()
    triggerShake(s, 8, 0.25)
    updateShake(s, 0.1)
    expect(s.duration).toBeCloseTo(0.15)
  })

  it('clamps duration and magnitude to 0 when expired', () => {
    const s = makeShake()
    triggerShake(s, 8, 0.1)
    updateShake(s, 0.2) // overshoot
    expect(s.duration).toBe(0)
    expect(s.magnitude).toBe(0)
  })

  it('is frame-rate independent — same result at 30fps vs 60fps', () => {
    const s60 = makeShake(); triggerShake(s60, 8, 0.5)
    const s30 = makeShake(); triggerShake(s30, 8, 0.5)
    // Simulate 300ms at 60fps (18 steps of 1/60)
    for (let i = 0; i < 18; i++) updateShake(s60, 1 / 60)
    // Simulate same 300ms at 30fps (9 steps of 1/30)
    for (let i = 0; i < 9; i++) updateShake(s30, 1 / 30)
    expect(s60.duration).toBeCloseTo(s30.duration, 2)
  })
})
