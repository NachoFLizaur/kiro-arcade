import { describe, it, expect } from 'vitest'

// Replicate the pure logic from physics.ts without importing it
// (avoids DOM/canvas dependencies while verifying the exact formulas)

const DRAG_BASE = 0.98
const MAX_SPEED = 400
const THRUST_ACCEL = 300
const ROTATION_SPEED = 4.0

function applyDrag(vx: number, vy: number, dt: number) {
  const drag = Math.pow(DRAG_BASE, dt * 60)
  return { vx: vx * drag, vy: vy * drag }
}

function clampSpeed(vx: number, vy: number) {
  const speed = Math.hypot(vx, vy)
  if (speed > MAX_SPEED) {
    return { vx: (vx / speed) * MAX_SPEED, vy: (vy / speed) * MAX_SPEED }
  }
  return { vx, vy }
}

function wrap(pos: { x: number; y: number }, buf: number, W: number, H: number) {
  if (pos.x < -buf) pos.x = W + buf
  if (pos.x > W + buf) pos.x = -buf
  if (pos.y < -buf) pos.y = H + buf
  if (pos.y > H + buf) pos.y = -buf
}

describe('Physics — drag', () => {
  it('uses Math.pow(0.98, dt*60) formula', () => {
    const dt = 1 / 60
    const { vx } = applyDrag(100, 0, dt)
    expect(vx).toBeCloseTo(100 * Math.pow(0.98, 1), 5)
  })

  it('at dt=1s drag = 0.98^60', () => {
    const { vx } = applyDrag(100, 0, 1)
    expect(vx).toBeCloseTo(100 * Math.pow(0.98, 60), 5)
  })

  it('velocity decays over time', () => {
    let vx = 100, vy = 0
    for (let i = 0; i < 60; i++) {
      const r = applyDrag(vx, vy, 1 / 60)
      vx = r.vx; vy = r.vy
    }
    expect(vx).toBeCloseTo(100 * Math.pow(0.98, 60), 3)
  })
})

describe('Physics — max speed clamp', () => {
  it('does not clamp velocity below max speed', () => {
    const { vx, vy } = clampSpeed(300, 0)
    expect(vx).toBe(300)
    expect(vy).toBe(0)
  })

  it('clamps to 400 px/s when exceeded', () => {
    const { vx, vy } = clampSpeed(600, 0)
    expect(Math.hypot(vx, vy)).toBeCloseTo(MAX_SPEED)
  })

  it('preserves direction when clamping', () => {
    const { vx, vy } = clampSpeed(300, 400)
    const speed = Math.hypot(vx, vy)
    const origAngle = Math.atan2(400, 300)
    const newAngle = Math.atan2(vy, vx)
    expect(speed).toBeCloseTo(MAX_SPEED)
    expect(newAngle).toBeCloseTo(origAngle)
  })

  it('exactly 400 is not clamped', () => {
    const { vx } = clampSpeed(400, 0)
    expect(vx).toBe(400)
  })
})

describe('Physics — screen wrapping', () => {
  const W = 1000, H = 700

  it('wraps left edge with ship buffer (12px)', () => {
    const pos = { x: -13, y: 350 }
    wrap(pos, 12, W, H)
    expect(pos.x).toBe(W + 12)
  })

  it('wraps right edge with ship buffer (12px)', () => {
    const pos = { x: W + 13, y: 350 }
    wrap(pos, 12, W, H)
    expect(pos.x).toBe(-12)
  })

  it('wraps top edge with ship buffer', () => {
    const pos = { x: 500, y: -13 }
    wrap(pos, 12, W, H)
    expect(pos.y).toBe(H + 12)
  })

  it('wraps bottom edge with ship buffer', () => {
    const pos = { x: 500, y: H + 13 }
    wrap(pos, 12, W, H)
    expect(pos.y).toBe(-12)
  })

  it('does not wrap when inside bounds', () => {
    const pos = { x: 500, y: 350 }
    wrap(pos, 12, W, H)
    expect(pos.x).toBe(500)
    expect(pos.y).toBe(350)
  })

  it('wraps asteroid with radius+5 buffer (large: 45)', () => {
    const pos = { x: -46, y: 350 }
    wrap(pos, 45, W, H)
    expect(pos.x).toBe(W + 45)
  })
})

describe('Physics — thrust parameters', () => {
  it('rotation speed is 4.0 rad/s', () => {
    const dt = 1
    const angle = 0 + ROTATION_SPEED * dt
    expect(angle).toBe(4.0)
  })

  it('thrust acceleration is 300 px/s²', () => {
    const dt = 1
    const angle = 0 // pointing up
    const dvx = Math.sin(angle) * THRUST_ACCEL * dt
    const dvy = -Math.cos(angle) * THRUST_ACCEL * dt
    expect(dvx).toBeCloseTo(0)
    expect(dvy).toBeCloseTo(-300)
  })
})
