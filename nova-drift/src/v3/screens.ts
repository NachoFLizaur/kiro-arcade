export const HS_KEY = 'nova-drift-highscore'

export function getHighScore(): number {
  return parseInt(localStorage.getItem(HS_KEY) ?? '0', 10)
}

export function saveHighScore(score: number): void {
  const hs = getHighScore()
  if (score > hs) localStorage.setItem(HS_KEY, String(score))
}

// Animated star field (module-level, shared across screens)
const STARS: Array<{ x: number; y: number; r: number }> = []
let starsInit = false

function initStars(w: number, h: number): void {
  if (starsInit) return
  for (let i = 0; i < 80; i++) {
    STARS.push({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.5 + 0.3 })
  }
  starsInit = true
}

export function drawStartScreen(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  initStars(w, h)
  ctx.fillStyle = '#0a0a1a'
  ctx.fillRect(0, 0, w, h)

  // Stars
  ctx.fillStyle = '#ffffff'
  for (const s of STARS) {
    ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t * 0.7 + s.x)
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill()
  }
  ctx.globalAlpha = 1

  ctx.textAlign = 'center'

  // Title
  ctx.shadowColor = '#00ffff'
  ctx.shadowBlur = 20 + 10 * Math.sin(t * Math.PI)
  ctx.fillStyle = '#00ffff'
  ctx.font = 'bold 56px Orbitron, monospace'
  ctx.fillText('NOVA DRIFT', w / 2, h / 2 - 80)

  ctx.shadowBlur = 0
  ctx.font = '12px Orbitron, monospace'
  ctx.fillStyle = '#8b5cf6'
  ctx.fillText('A Neon Synthwave Asteroids Experience', w / 2, h / 2 - 40)

  // Blinking prompt (2Hz)
  if (Math.floor(t * 2) % 2 === 0) {
    ctx.fillStyle = '#ffffff'
    ctx.font = '16px Orbitron, monospace'
    ctx.fillText('PRESS ENTER TO START', w / 2, h / 2 + 20)
  }

  // High score
  const hs = getHighScore()
  ctx.fillStyle = '#ff1493'
  ctx.font = '14px Orbitron, monospace'
  ctx.fillText(`HIGH SCORE: ${hs}`, w / 2, h / 2 + 60)

  // Controls hint
  ctx.fillStyle = '#8b5cf6'
  ctx.font = '10px Orbitron, monospace'
  ctx.fillText('WASD / Arrows: Move  •  Space: Shoot  •  Enter: Pause', w / 2, h - 30)

  ctx.textAlign = 'left'
  ctx.shadowBlur = 0
}

export function drawGameOverScreen(
  ctx: CanvasRenderingContext2D, w: number, h: number,
  score: number, alpha: number, t: number,
): void {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = 'rgba(10,10,26,0.85)'
  ctx.fillRect(0, 0, w, h)

  ctx.textAlign = 'center'

  // GAME OVER title
  ctx.shadowColor = '#ff1493'
  ctx.shadowBlur = 25
  ctx.fillStyle = '#ff1493'
  ctx.font = 'bold 56px Orbitron, monospace'
  ctx.fillText('GAME OVER', w / 2, h / 2 - 80)

  ctx.shadowBlur = 0
  ctx.fillStyle = '#ffffff'
  ctx.font = '24px Orbitron, monospace'
  ctx.fillText(`SCORE: ${score}`, w / 2, h / 2 - 20)

  const hs = getHighScore()
  const isNew = score >= hs && score > 0
  if (isNew && Math.floor(t * 2) % 2 === 0) {
    ctx.fillStyle = '#ffd700'
    ctx.font = 'bold 18px Orbitron, monospace'
    ctx.fillText('NEW HIGH SCORE!', w / 2, h / 2 + 20)
  } else {
    ctx.fillStyle = '#ff1493'
    ctx.font = '16px Orbitron, monospace'
    ctx.fillText(`HIGH SCORE: ${hs}`, w / 2, h / 2 + 20)
  }

  // Blinking restart prompt
  if (Math.floor(t * 2) % 2 === 0) {
    ctx.fillStyle = '#00ffff'
    ctx.font = '14px Orbitron, monospace'
    ctx.fillText('PRESS ENTER TO RESTART', w / 2, h / 2 + 70)
  }

  ctx.textAlign = 'left'
  ctx.restore()
}
