import type { Bullet, Ship } from '../types'

const BULLET_SPEED = 500
const BULLET_LIFE = 1.5

export function createBullet(ship: Ship): Bullet {
  return {
    pos: {
      x: ship.pos.x + Math.sin(ship.angle) * 16,
      y: ship.pos.y - Math.cos(ship.angle) * 16,
    },
    vel: {
      x: ship.vel.x + Math.sin(ship.angle) * BULLET_SPEED,
      y: ship.vel.y - Math.cos(ship.angle) * BULLET_SPEED,
    },
    life: BULLET_LIFE,
  }
}
