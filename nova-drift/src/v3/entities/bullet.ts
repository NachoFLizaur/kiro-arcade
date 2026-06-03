import type { Bullet, Ship } from '../types'

const BULLET_SPEED = 500
const BULLET_LIFE = 1.5

export function createBullet(ship: Ship, angleOffset = 0): Bullet {
  const angle = ship.angle + angleOffset
  return {
    pos: {
      x: ship.pos.x + Math.sin(angle) * 16,
      y: ship.pos.y - Math.cos(angle) * 16,
    },
    vel: {
      x: ship.vel.x + Math.sin(angle) * BULLET_SPEED,
      y: ship.vel.y - Math.cos(angle) * BULLET_SPEED,
    },
    life: BULLET_LIFE,
  }
}
