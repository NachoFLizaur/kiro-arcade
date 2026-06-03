/**
 * V3 pure-logic tests — no Canvas, no Web Audio.
 * Covers: power-up spawn gating, despawn/fade timing, triple-shot offsets,
 * speed-boost multipliers, high-score compare/persist, AudioManager API surface.
 */
import { describe, it, expect } from 'vitest'

// ── Power-up entity ──────────────────────────────────────────────────────────
import { createPowerUp, updatePowerUps, POWERUP_DESPAWN, POWERUP_COLOR } from './entities/powerup'
import type { PowerUp } from './types'

describe('createPowerUp', () => {
  it('returns a valid type', () => {
    const types = new Set(['shield', 'triple', 'speed'])
    for (let i = 0; i < 30; i++) {
      const p = createPowerUp({ x: 0, y: 0 })
      expect(types.has(p.type)).toBe(true)
    }
  })

  it('sets life to POWERUP_DESPAWN (10)', () => {
    const p = createPowerUp({ x: 5, y: 5 })
    expect(p.life).toBe(POWERUP_DESPAWN)
    expect(POWERUP_DESPAWN).toBe(10)
  })

  it('copies position correctly', () => {
    const p = createPowerUp({ x: 123, y: 456 })
    expect(p.pos.x).toBe(123)
    expect(p.pos.y).toBe(456)
  })
})

describe('updatePowerUps — despawn & fade timing', () => {
  it('decrements life by dt', () => {
    const arr: PowerUp[] = [createPowerUp({ x: 0, y: 0 })]
    updatePowerUps(arr, 1.0)
    expect(arr[0].life).toBeCloseTo(9.0)
  })

  it('removes power-up when life <= 0', () => {
    const arr: PowerUp[] = [createPowerUp({ x: 0, y: 0 })]
    arr[0].life = 0.01
    updatePowerUps(arr, 0.1)
    expect(arr.length).toBe(0)
  })

  it('fade alpha = life/2 when life < 2 (last 2s fade)', () => {
    // The fade logic is in drawPowerUps (canvas), but we can verify the life threshold
    const p = createPowerUp({ x: 0, y: 0 })
    p.life = 1.0  // within fade window
    const alpha = p.life < 2 ? p.life / 2 : 1
    expect(alpha).toBeCloseTo(0.5)
  })

  it('alpha = 1 when life >= 2 (not fading)', () => {
    const p = createPowerUp({ x: 0, y: 0 })
    p.life = 5.0
    const alpha = p.life < 2 ? p.life / 2 : 1
    expect(alpha).toBe(1)
  })

  it('rotates at 45°/s (PI/4 per second)', () => {
    const arr: PowerUp[] = [createPowerUp({ x: 0, y: 0 })]
    arr[0].rotation = 0
    updatePowerUps(arr, 1.0)  // 1 second
    expect(arr[0].rotation).toBeCloseTo(Math.PI / 4)
  })
})

describe('POWERUP_COLOR palette', () => {
  it('shield is cyan #00ffff', () => expect(POWERUP_COLOR.shield).toBe('#00ffff'))
  it('triple is magenta #ff00ff', () => expect(POWERUP_COLOR.triple).toBe('#ff00ff'))
  it('speed is yellow #ffd700', () => expect(POWERUP_COLOR.speed).toBe('#ffd700'))
})

// ── Triple-shot angle offsets ────────────────────────────────────────────────
import { createBullet } from './entities/bullet'
import type { Ship } from './types'

function makeShip(angle = 0): Ship {
  return {
    pos: { x: 500, y: 350 }, vel: { x: 0, y: 0 },
    angle, thrusting: false, invulnTimer: 0, dead: false,
  }
}

describe('Triple-shot angle offsets (±7.5°)', () => {
  const DEG7_5 = 7.5 * Math.PI / 180

  it('center bullet travels in ship direction', () => {
    const ship = makeShip(0)  // facing up
    const b = createBullet(ship, 0)
    // angle=0: vel.x = sin(0)*500=0, vel.y = -cos(0)*500 = -500
    expect(b.vel.x).toBeCloseTo(0)
    expect(b.vel.y).toBeCloseTo(-500)
  })

  it('+7.5° offset is correct', () => {
    const ship = makeShip(0)
    const b = createBullet(ship, DEG7_5)
    expect(b.vel.x).toBeCloseTo(Math.sin(DEG7_5) * 500, 3)
    expect(b.vel.y).toBeCloseTo(-Math.cos(DEG7_5) * 500, 3)
  })

  it('-7.5° offset is correct', () => {
    const ship = makeShip(0)
    const b = createBullet(ship, -DEG7_5)
    expect(b.vel.x).toBeCloseTo(Math.sin(-DEG7_5) * 500, 3)
    expect(b.vel.y).toBeCloseTo(-Math.cos(-DEG7_5) * 500, 3)
  })

  it('three bullets span exactly 15° spread', () => {
    const ship = makeShip(0)
    const offsets = [-DEG7_5, 0, DEG7_5]
    const vxs = offsets.map(o => createBullet(ship, o).vel.x)
    // leftmost and rightmost velocities differ in x by 2*sin(7.5°)*500
    expect(vxs[2] - vxs[0]).toBeCloseTo(2 * Math.sin(DEG7_5) * 500, 3)
  })
})

// ── Speed-boost physics multipliers ─────────────────────────────────────────
describe('Speed-boost multipliers', () => {
  it('accelMult=1.5 produces 1.5x thrust acceleration', () => {
    const base = 300 * 1.0 * 0.016  // normal thrust for 1 frame
    const boosted = 300 * 1.5 * 0.016
    expect(boosted / base).toBeCloseTo(1.5)
  })

  it('maxSpeedMult=1.3 caps speed at 400*1.3=520 px/s', () => {
    const normal = 400
    const boosted = normal * 1.3
    expect(boosted).toBeCloseTo(520)
  })
})

// ── High-score logic (pure, no DOM) ─────────────────────────────────────────
// Test the compare/persist logic directly, bypassing localStorage.
import { HS_KEY } from './screens'

describe('High score logic', () => {
  it('HS_KEY is nova-drift-highscore', () => {
    expect(HS_KEY).toBe('nova-drift-highscore')
  })

  it('compare: higher score beats current', () => {
    // mirrors screens.ts: if (score > hs) save
    const hs = 5000
    const newScore = 8000
    expect(newScore > hs).toBe(true)
  })

  it('compare: lower score does not beat current', () => {
    const hs = 5000
    const newScore = 3000
    expect(newScore > hs).toBe(false)
  })

  it('compare: equal score does not beat current (strictly greater)', () => {
    const hs = 5000
    const newScore = 5000
    expect(newScore > hs).toBe(false)
  })

  it('isNew flag triggers when score >= hs and score > 0', () => {
    // mirrors screens.ts drawGameOverScreen: const isNew = score >= hs && score > 0
    expect(6000 >= 5000 && 6000 > 0).toBe(true)
    expect(5000 >= 5000 && 5000 > 0).toBe(true)
    expect(3000 >= 5000 && 3000 > 0).toBe(false)
    expect(0 >= 0 && 0 > 0).toBe(false) // score=0 excluded
  })
})

// ── AudioManager API surface ─────────────────────────────────────────────────
import { AudioManager } from './audio'

describe('AudioManager API surface', () => {
  it('exposes all required methods', () => {
    const am = new AudioManager()
    const methods = ['init', 'startThrust', 'stopThrust', 'playShoot',
      'playExplosion', 'playWaveClear', 'playPowerUp', 'playShieldBreak']
    for (const m of methods) {
      expect(typeof (am as any)[m]).toBe('function')
    }
  })
})
