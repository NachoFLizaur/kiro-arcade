import type { Ship } from '../types'

export function createShip(cx: number, cy: number): Ship {
  return {
    pos: { x: cx, y: cy },
    vel: { x: 0, y: 0 },
    angle: 0,
    thrusting: false,
    invulnTimer: 2,
    dead: false,
  }
}

export function respawnShip(ship: Ship, cx: number, cy: number): void {
  ship.pos.x = cx
  ship.pos.y = cy
  ship.vel.x = 0
  ship.vel.y = 0
  ship.angle = 0
  ship.dead = false
  ship.invulnTimer = 2
}
