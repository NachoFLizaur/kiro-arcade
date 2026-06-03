import type { Asteroid, AsteroidSize, Vec2 } from '../types'

const RADIUS: Record<AsteroidSize, number> = { large: 40, medium: 20, small: 10 }
const SPEED: Record<AsteroidSize, [number, number]> = {
  large: [40, 80], medium: [60, 120], small: [80, 160],
}

function randomVertices(radius: number, count: number): Vec2[] {
  const verts: Vec2[] = []
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2
    const r = radius * (0.7 + Math.random() * 0.6) // ±30%
    verts.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r })
  }
  return verts
}

function randomVelocity(speed: number, cx: number, cy: number, px: number, py: number): Vec2 {
  // Random direction but never directly toward center
  const toCenterAngle = Math.atan2(cy - py, cx - px)
  const spread = Math.PI * 0.8 // allow up to 144° arc excluding dead-center
  const angle = toCenterAngle + Math.PI + (Math.random() - 0.5) * spread * 2
  return { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed }
}

export function createAsteroid(
  pos: Vec2,
  size: AsteroidSize,
  speedMult: number,
  cx: number,
  cy: number,
  vel?: Vec2,
): Asteroid {
  const radius = RADIUS[size]
  const [minS, maxS] = SPEED[size]
  const speed = (minS + Math.random() * (maxS - minS)) * speedMult
  const vertCount = 8 + Math.floor(Math.random() * 5) // 8-12
  return {
    pos: { x: pos.x, y: pos.y },
    vel: vel ?? randomVelocity(speed, cx, cy, pos.x, pos.y),
    size,
    radius,
    rotation: 0,
    rotSpeed: (Math.random() * 3 - 1.5),
    vertices: randomVertices(radius, vertCount),
  }
}

export function spawnEdgeAsteroid(
  w: number, h: number, size: AsteroidSize, speedMult: number,
): Asteroid {
  const side = Math.floor(Math.random() * 4)
  let pos: Vec2
  if (side === 0) pos = { x: Math.random() * w, y: -50 }
  else if (side === 1) pos = { x: w + 50, y: Math.random() * h }
  else if (side === 2) pos = { x: Math.random() * w, y: h + 50 }
  else pos = { x: -50, y: Math.random() * h }
  return createAsteroid(pos, size, speedMult, w / 2, h / 2)
}

export function splitAsteroid(a: Asteroid, cx: number, cy: number, speedMult: number): Asteroid[] {
  if (a.size === 'large') {
    return [
      createAsteroid(a.pos, 'medium', speedMult, cx, cy),
      createAsteroid(a.pos, 'medium', speedMult, cx, cy),
    ]
  }
  if (a.size === 'medium') {
    return [
      createAsteroid(a.pos, 'small', speedMult, cx, cy),
      createAsteroid(a.pos, 'small', speedMult, cx, cy),
    ]
  }
  return []
}

export const SCORE: Record<AsteroidSize, number> = { large: 25, medium: 50, small: 100 }
