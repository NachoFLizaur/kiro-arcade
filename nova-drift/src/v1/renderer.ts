import type { GameState } from './types'

export function clearScreen(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#0a0a1a'
  ctx.fillRect(0, 0, w, h)
}

export function drawShip(ctx: CanvasRenderingContext2D, state: GameState): void {
  const { ship } = state
  if (ship.dead) return
  // Blink during invulnerability (8Hz = toggle every ~62.5ms)
  if (ship.invulnTimer > 0 && Math.floor(ship.invulnTimer * 8) % 2 === 0) return

  ctx.save()
  ctx.translate(ship.pos.x, ship.pos.y)
  ctx.rotate(ship.angle)
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, -14)
  ctx.lineTo(10, 10)
  ctx.lineTo(0, 6)
  ctx.lineTo(-10, 10)
  ctx.closePath()
  ctx.stroke()

  if (ship.thrusting) {
    ctx.strokeStyle = '#aaaaaa'
    ctx.beginPath()
    ctx.moveTo(-5, 8)
    ctx.lineTo(0, 14 + Math.random() * 6)
    ctx.lineTo(5, 8)
    ctx.stroke()
  }
  ctx.restore()
}

export function drawAsteroids(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2
  for (const a of state.asteroids) {
    ctx.save()
    ctx.translate(a.pos.x, a.pos.y)
    ctx.rotate(a.rotation)
    ctx.beginPath()
    ctx.moveTo(a.vertices[0].x, a.vertices[0].y)
    for (let i = 1; i < a.vertices.length; i++) {
      ctx.lineTo(a.vertices[i].x, a.vertices[i].y)
    }
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }
}

export function drawBullets(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = '#ffffff'
  for (const b of state.bullets) {
    ctx.beginPath()
    ctx.arc(b.pos.x, b.pos.y, 3, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function drawHUD(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = '#ffffff'
  ctx.font = '16px Orbitron, monospace'
  ctx.fillText(`SCORE  ${state.score}`, 16, 28)
  ctx.fillText(`WAVE  ${state.wave}`, 16, 52)

  // Lives as ship icons
  for (let i = 0; i < state.lives; i++) {
    const x = state.canvas.width - 30 - i * 24
    ctx.save()
    ctx.translate(x, 20)
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(0, -8)
    ctx.lineTo(6, 6)
    ctx.lineTo(0, 3)
    ctx.lineTo(-6, 6)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }
}

export function drawWaveTransition(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.font = 'bold 32px Orbitron, monospace'
  ctx.textAlign = 'center'
  ctx.fillText(`WAVE  ${state.wave}`, state.canvas.width / 2, state.canvas.height / 2)
  ctx.textAlign = 'left'
}

export function drawPause(ctx: CanvasRenderingContext2D, state: GameState): void {
  const W = state.canvas.width, H = state.canvas.height
  ctx.fillStyle = 'rgba(10,10,26,0.75)'
  ctx.fillRect(0, 0, W, H)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.font = 'bold 40px Orbitron, monospace'
  ctx.fillText('PAUSED', W / 2, H / 2 - 60)

  ctx.font = '18px Orbitron, monospace'
  ctx.fillStyle = '#00ffff'
  ctx.fillText('RESUME  [ENTER / ESC]', W / 2, H / 2)
  ctx.fillStyle = '#ff1493'
  ctx.fillText('BACK TO MENU  [M]', W / 2, H / 2 + 40)
  ctx.textAlign = 'left'
}
