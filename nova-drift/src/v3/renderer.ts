import type { GameState } from './types'
import { POWERUP_COLOR } from './entities/powerup'

// Scrolling grid offset (module-level, updated each frame)
let gridOffset = 0

export function clearScreen(ctx: CanvasRenderingContext2D, w: number, h: number, dt: number): void {
  ctx.fillStyle = '#0a0a1a'
  ctx.fillRect(0, 0, w, h)

  // Animated grid
  gridOffset = (gridOffset + 20 * dt) % 60
  ctx.strokeStyle = 'rgba(139,92,246,0.12)'
  ctx.lineWidth = 1
  ctx.shadowBlur = 0
  for (let x = (gridOffset % 60) - 60; x < w + 60; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke()
  }
  for (let y = (gridOffset % 60) - 60; y < h + 60; y += 60) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke()
  }
}

function glow(ctx: CanvasRenderingContext2D, color: string, blur: number): void {
  ctx.shadowColor = color
  ctx.shadowBlur = blur
}

export function drawShip(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { ship } = state
  if (ship.dead) return
  if (ship.invulnTimer > 0 && Math.floor(ship.invulnTimer * 8) % 2 === 0) return

  ctx.save()
  ctx.translate(ship.pos.x, ship.pos.y)
  ctx.rotate(ship.angle)

  // Ship body — cyan glow
  glow(ctx, '#00ffff', 15)
  ctx.strokeStyle = '#00ffff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -14)
  ctx.lineTo(10, 10)
  ctx.lineTo(0, 6)
  ctx.lineTo(-10, 10)
  ctx.closePath()
  ctx.stroke()

  ctx.restore()

  // Shield bubble (drawn without rotation)
  if (state.hasShield) {
    ctx.save()
    ctx.translate(ship.pos.x, ship.pos.y)
    glow(ctx, '#00ffff', 20)
    ctx.strokeStyle = 'rgba(0,255,255,0.7)'
    ctx.lineWidth = 2
    ctx.globalAlpha = 0.5
    ctx.beginPath()
    ctx.arc(0, 0, 22, 0, Math.PI * 2)
    ctx.stroke()
    ctx.restore()
    ctx.globalAlpha = 1
  }
}

export function drawAsteroids(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const a of state.asteroids) {
    ctx.save()
    ctx.translate(a.pos.x, a.pos.y)
    ctx.rotate(a.rotation)
    glow(ctx, '#8b5cf6', 12)
    ctx.strokeStyle = '#8b5cf6'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(a.vertices[0].x, a.vertices[0].y)
    for (let i = 1; i < a.vertices.length; i++) ctx.lineTo(a.vertices[i].x, a.vertices[i].y)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }
}

export function drawBullets(ctx: CanvasRenderingContext2D, state: GameState): void {
  for (const b of state.bullets) {
    // Afterglow trail — faint ring slightly behind
    const alpha = Math.min(b.life / 1.5, 1)
    ctx.globalAlpha = alpha * 0.4
    glow(ctx, '#ff1493', 8)
    ctx.fillStyle = '#ff1493'
    ctx.beginPath()
    ctx.arc(b.pos.x - b.vel.x * 0.016, b.pos.y - b.vel.y * 0.016, 4, 0, Math.PI * 2)
    ctx.fill()

    // Bullet core
    ctx.globalAlpha = alpha
    glow(ctx, '#ff1493', 14)
    ctx.fillStyle = '#ff1493'
    ctx.beginPath()
    ctx.arc(b.pos.x, b.pos.y, 3, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
}

export function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.shadowBlur = 0
  ctx.font = '14px Orbitron, monospace'

  // Score
  ctx.fillStyle = '#ff1493'
  ctx.fillText('SCORE', 16, 26)
  ctx.fillStyle = '#ffffff'
  ctx.font = '18px Orbitron, monospace'
  ctx.fillText(`${state.score}`, 80, 26)

  // Wave
  ctx.font = '14px Orbitron, monospace'
  ctx.fillStyle = '#ff1493'
  ctx.fillText('WAVE', 16, 50)
  ctx.fillStyle = '#00ffff'
  ctx.font = '18px Orbitron, monospace'
  ctx.fillText(`${state.wave}`, 72, 50)

  // Lives — ship icons in cyan
  for (let i = 0; i < state.lives; i++) {
    const x = state.canvas.width - 30 - i * 24
    ctx.save()
    ctx.translate(x, 20)
    glow(ctx, '#00ffff', 8)
    ctx.strokeStyle = '#00ffff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(0, -8); ctx.lineTo(6, 6); ctx.lineTo(0, 3); ctx.lineTo(-6, 6)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }

  // Active power-up indicator (top-right, below lives)
  if (state.activePowerUp) {
    const { type, timer } = state.activePowerUp
    const color = POWERUP_COLOR[type]
    const barW = 80
    const bx = state.canvas.width - barW - 16
    const by = 45
    ctx.font = '10px Orbitron, monospace'
    ctx.fillStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = 8
    ctx.fillText(type.toUpperCase(), bx, by)
    ctx.shadowBlur = 0
    // Bar background
    ctx.fillStyle = '#333'
    ctx.fillRect(bx, by + 4, barW, 6)
    // Bar fill
    ctx.fillStyle = color
    ctx.fillRect(bx, by + 4, barW * (timer / 8), 6)
  }

  // Shield indicator
  if (state.hasShield) {
    const bx = state.canvas.width - 96 - 16
    const by = state.activePowerUp ? 70 : 45
    ctx.font = '10px Orbitron, monospace'
    ctx.fillStyle = '#00ffff'
    ctx.shadowColor = '#00ffff'
    ctx.shadowBlur = 8
    ctx.fillText('SHIELD', bx, by)
    ctx.shadowBlur = 0
  }

  ctx.shadowBlur = 0
}

export function drawWaveTransition(ctx: CanvasRenderingContext2D, state: GameState): void {
  const W = state.canvas.width, H = state.canvas.height
  ctx.textAlign = 'center'
  glow(ctx, '#00ffff', 20)
  ctx.fillStyle = '#00ffff'
  ctx.font = 'bold 36px Orbitron, monospace'
  ctx.fillText(`WAVE  ${state.wave}`, W / 2, H / 2)
  ctx.shadowBlur = 0
  ctx.textAlign = 'left'
}

export function drawPause(ctx: CanvasRenderingContext2D, state: GameState): void {
  const W = state.canvas.width, H = state.canvas.height
  ctx.fillStyle = 'rgba(10,10,26,0.75)'
  ctx.fillRect(0, 0, W, H)
  ctx.textAlign = 'center'

  glow(ctx, '#00ffff', 20)
  ctx.fillStyle = '#00ffff'
  ctx.font = 'bold 40px Orbitron, monospace'
  ctx.fillText('PAUSED', W / 2, H / 2 - 60)

  ctx.shadowBlur = 0
  ctx.font = '18px Orbitron, monospace'
  ctx.fillStyle = '#00ffff'
  ctx.fillText('RESUME  [ENTER / ESC]', W / 2, H / 2)
  ctx.fillStyle = '#ff1493'
  ctx.fillText('BACK TO MENU  [M]', W / 2, H / 2 + 40)
  ctx.textAlign = 'left'
}
