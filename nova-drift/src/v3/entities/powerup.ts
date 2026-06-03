import type { PowerUp, PowerUpType, Vec2 } from '../types'

export const POWERUP_COLOR: Record<PowerUpType, string> = {
  shield: '#00ffff',
  triple: '#ff00ff',
  speed: '#ffd700',
}

export const POWERUP_DESPAWN = 10
const TYPES: PowerUpType[] = ['shield', 'triple', 'speed']

export function createPowerUp(pos: Vec2): PowerUp {
  return {
    pos: { x: pos.x, y: pos.y },
    type: TYPES[Math.floor(Math.random() * 3)],
    life: POWERUP_DESPAWN,
    rotation: 0,
  }
}

export function updatePowerUps(powerUps: PowerUp[], dt: number): void {
  for (let i = powerUps.length - 1; i >= 0; i--) {
    powerUps[i].life -= dt
    powerUps[i].rotation += (Math.PI / 4) * dt  // 45°/s
    if (powerUps[i].life <= 0) powerUps.splice(i, 1)
  }
}

export function drawPowerUps(ctx: CanvasRenderingContext2D, powerUps: PowerUp[], t: number): void {
  for (const p of powerUps) {
    const alpha = p.life < 2 ? p.life / 2 : 1
    const pulse = 0.8 + 0.2 * Math.sin(t * Math.PI * 4)  // 2Hz
    const color = POWERUP_COLOR[p.type]

    ctx.save()
    ctx.globalAlpha = alpha
    ctx.translate(p.pos.x, p.pos.y)
    ctx.rotate(p.rotation)
    ctx.scale(pulse, pulse)
    ctx.shadowColor = color
    ctx.shadowBlur = 15
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    ctx.beginPath()
    // Draw simple diamond shape
    ctx.moveTo(0, -10)
    ctx.lineTo(10, 0)
    ctx.lineTo(0, 10)
    ctx.lineTo(-10, 0)
    ctx.closePath()
    ctx.stroke()
    // Inner circle
    ctx.beginPath()
    ctx.arc(0, 0, 5, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
  }
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
}
