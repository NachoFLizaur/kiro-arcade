import type { GameState } from '../types'
import { spawnEdgeAsteroid } from '../entities/asteroid'

export function waveAsteroidCount(wave: number): number {
  return 4 + (wave - 1) * 2
}

export function waveSpeedMult(wave: number): number {
  return Math.min(1.0 + (wave - 1) * 0.05, 1.5)
}

export function spawnWave(state: GameState): void {
  const { canvas, wave } = state
  const count = waveAsteroidCount(wave)
  const speed = waveSpeedMult(wave)
  for (let i = 0; i < count; i++) {
    state.asteroids.push(spawnEdgeAsteroid(canvas.width, canvas.height, 'large', speed))
  }
}
