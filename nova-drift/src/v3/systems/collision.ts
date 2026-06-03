import type { GameState } from '../types'
import { splitAsteroid, SCORE } from '../entities/asteroid'
import { respawnShip } from '../entities/ship'

const SHIP_RADIUS = 12

export function updateCollisions(state: GameState, speedMult: number): void {
  const { ship, bullets, asteroids, canvas } = state
  const cx = canvas.width / 2, cy = canvas.height / 2

  // Bullet vs asteroid
  const bulletsToRemove = new Set<number>()
  const asteroidsToRemove = new Set<number>()
  const newAsteroids = []

  for (let bi = 0; bi < bullets.length; bi++) {
    if (bulletsToRemove.has(bi)) continue
    const b = bullets[bi]
    for (let ai = 0; ai < asteroids.length; ai++) {
      if (asteroidsToRemove.has(ai)) continue
      const a = asteroids[ai]
      if (circle(b.pos, 3, a.pos, a.radius)) {
        bulletsToRemove.add(bi)
        asteroidsToRemove.add(ai)
        state.score += SCORE[a.size]
        // Extra life every 10000, max 5
        const before = Math.floor((state.score - SCORE[a.size]) / 10000)
        const after = Math.floor(state.score / 10000)
        if (after > before && state.lives < 5) state.lives++
        newAsteroids.push(...splitAsteroid(a, cx, cy, speedMult))
        break
      }
    }
  }

  // Apply removals
  state.bullets = bullets.filter((_, i) => !bulletsToRemove.has(i))
  state.asteroids = asteroids.filter((_, i) => !asteroidsToRemove.has(i))
  state.asteroids.push(...newAsteroids)

  // Ship vs asteroid
  if (!ship.dead && ship.invulnTimer <= 0) {
    for (const a of state.asteroids) {
      if (circle(ship.pos, SHIP_RADIUS, a.pos, a.radius)) {
        // Shield absorbs 1 hit
        if (state.hasShield) {
          state.hasShield = false
          ship.invulnTimer = 1  // 1s invuln after shield breaks
          // shield-break sound triggered from game.ts via onShieldBreak callback — handled inline
          // We set a flag the game loop reads
          ;(state as any)._shieldBroke = true
          break
        }
        state.lives--
        if (state.lives <= 0) {
          state.lives = 0
          ship.dead = true
        } else {
          respawnShip(ship, cx, cy)
        }
        break
      }
    }
  }
}

function circle(
  p1: { x: number; y: number }, r1: number,
  p2: { x: number; y: number }, r2: number,
): boolean {
  const dx = p1.x - p2.x, dy = p1.y - p2.y
  return dx * dx + dy * dy < (r1 + r2) * (r1 + r2)
}
