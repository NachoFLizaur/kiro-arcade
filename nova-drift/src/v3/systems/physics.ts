import type { GameState, Vec2 } from '../types'
import { InputState } from '../types'

const ROTATION_SPEED = 4.0   // rad/s
const THRUST_ACCEL = 300      // px/s²
const MAX_SPEED = 400         // px/s
const DRAG_BASE = 0.98        // per frame at 60fps

export function updatePhysics(
  state: GameState,
  input: InputState,
  dt: number,
  accelMult = 1.0,
  maxSpeedMult = 1.0,
): void {
  const { ship, bullets, asteroids, canvas } = state
  const W = canvas.width, H = canvas.height

  if (!ship.dead) {
    // Rotation
    if (input.left)  ship.angle -= ROTATION_SPEED * dt
    if (input.right) ship.angle += ROTATION_SPEED * dt

    // Thrust
    ship.thrusting = input.up
    if (input.up) {
      ship.vel.x += Math.sin(ship.angle) * THRUST_ACCEL * accelMult * dt
      ship.vel.y -= Math.cos(ship.angle) * THRUST_ACCEL * accelMult * dt
      const speed = Math.hypot(ship.vel.x, ship.vel.y)
      const maxSpd = MAX_SPEED * maxSpeedMult
      if (speed > maxSpd) {
        ship.vel.x = (ship.vel.x / speed) * maxSpd
        ship.vel.y = (ship.vel.y / speed) * maxSpd
      }
    }

    // Drag
    const drag = Math.pow(DRAG_BASE, dt * 60)
    ship.vel.x *= drag
    ship.vel.y *= drag

    // Move
    ship.pos.x += ship.vel.x * dt
    ship.pos.y += ship.vel.y * dt

    // Wrap
    wrap(ship.pos, 12, W, H)

    // Invulnerability countdown
    if (ship.invulnTimer > 0) ship.invulnTimer -= dt
  }

  // Bullets
  for (const b of bullets) {
    b.pos.x += b.vel.x * dt
    b.pos.y += b.vel.y * dt
    b.life -= dt
  }

  // Asteroids
  for (const a of asteroids) {
    a.pos.x += a.vel.x * dt
    a.pos.y += a.vel.y * dt
    a.rotation += a.rotSpeed * dt
    wrap(a.pos, a.radius + 5, W, H)
  }
}

function wrap(pos: Vec2, buf: number, W: number, H: number): void {
  if (pos.x < -buf)    pos.x = W + buf
  if (pos.x > W + buf) pos.x = -buf
  if (pos.y < -buf)    pos.y = H + buf
  if (pos.y > H + buf) pos.y = -buf
}
