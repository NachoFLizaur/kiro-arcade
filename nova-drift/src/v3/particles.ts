export interface Particle {
  x: number; y: number
  vx: number; vy: number
  life: number; maxLife: number
  color: string; size: number
}

const pool: Particle[] = []
const MAX_PARTICLES = 200

export function emitExplosion(particles: Particle[], x: number, y: number, size: 'large' | 'medium' | 'small'): void {
  const counts = { large: 16, medium: 10, small: 6 }
  const speeds = { large: 120, medium: 90, small: 60 }
  const lives  = { large: 0.8, medium: 0.6, small: 0.4 }
  const colors = ['#ff00ff', '#8b5cf6', '#ff1493', '#ffffff']
  const count = counts[size]
  const spd   = speeds[size]
  const life  = lives[size]

  for (let i = 0; i < count && particles.length < MAX_PARTICLES; i++) {
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4
    const s = spd * (0.5 + Math.random() * 0.8)
    const p = pool.pop() ?? {} as Particle
    p.x = x; p.y = y
    p.vx = Math.cos(angle) * s; p.vy = Math.sin(angle) * s
    p.life = life * (0.7 + Math.random() * 0.6); p.maxLife = p.life
    p.color = colors[Math.floor(Math.random() * colors.length)]
    p.size = size === 'large' ? 3 : size === 'medium' ? 2 : 1.5
    particles.push(p)
  }
}

export function emitThrust(particles: Particle[], x: number, y: number, angle: number, color?: string): void {
  if (particles.length >= MAX_PARTICLES) return
  const exhaustAngle = angle + Math.PI + (Math.random() - 0.5) * 0.5
  const s = 60 + Math.random() * 80
  const p = pool.pop() ?? {} as Particle
  p.x = x; p.y = y
  p.vx = Math.sin(exhaustAngle) * s; p.vy = -Math.cos(exhaustAngle) * s
  p.life = 0.15 + Math.random() * 0.1; p.maxLife = p.life
  p.color = color ?? (Math.random() < 0.6 ? '#00ffff' : '#ff00ff')
  p.size = 2
  particles.push(p)
}

export function updateParticles(particles: Particle[], dt: number): void {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.x += p.vx * dt; p.y += p.vy * dt
    p.life -= dt
    if (p.life <= 0) {
      pool.push(particles[i])
      particles.splice(i, 1)
    }
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
  for (const p of particles) {
    const alpha = p.life / p.maxLife
    const size = p.size * alpha
    ctx.globalAlpha = alpha
    ctx.shadowColor = p.color
    ctx.shadowBlur = 6
    ctx.fillStyle = p.color
    ctx.beginPath()
    ctx.arc(p.x, p.y, Math.max(size, 0.5), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  ctx.shadowBlur = 0
}
