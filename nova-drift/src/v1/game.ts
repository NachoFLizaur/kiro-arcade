import type { GameState, InputState } from './types'
import { createShip, respawnShip } from './entities/ship'
import { createBullet } from './entities/bullet'
import { updatePhysics } from './systems/physics'
import { updateCollisions } from './systems/collision'
import { spawnWave, waveSpeedMult } from './systems/wave'
import {
  clearScreen, drawShip, drawAsteroids, drawBullets,
  drawHUD, drawWaveTransition, drawPause,
} from './renderer'

const WAVE_TRANSITION_TIME = 2
const FIRE_COOLDOWN = 0.2
const DEAD_RESTART_DELAY = 2

export function startGame(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')!
  const W = canvas.width, H = canvas.height

  const state: GameState = {
    ship: createShip(W / 2, H / 2),
    asteroids: [],
    bullets: [],
    score: 0,
    lives: 3,
    wave: 1,
    phase: 'wave_transition',
    waveTimer: WAVE_TRANSITION_TIME,
    fireCooldown: 0,
    canvas,
  }

  const input: InputState = { left: false, right: false, up: false, space: false }
  let deadTimer = 0
  let lastTime = 0
  let rafId = 0

  function handleKey(e: KeyboardEvent, down: boolean) {
    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': input.left = down; break
      case 'ArrowRight': case 'KeyD': input.right = down; break
      case 'ArrowUp': case 'KeyW': input.up = down; break
      case 'Space': input.space = down; e.preventDefault(); break
      case 'Enter':
        if (down) {
          if (state.phase === 'playing') state.phase = 'paused'
          else if (state.phase === 'paused') state.phase = 'playing'
        }
        break
      case 'Escape':
        if (down) {
          if (state.phase === 'playing') state.phase = 'paused'
          else if (state.phase === 'paused') state.phase = 'playing'
        }
        break
      case 'KeyM':
        if (down && state.phase === 'paused') window.location.hash = '#/'
        break
    }
  }

  window.addEventListener('keydown', e => handleKey(e, true))
  window.addEventListener('keyup', e => handleKey(e, false))

  function update(dt: number) {
    if (state.phase === 'paused') return

    if (state.phase === 'wave_transition') {
      state.waveTimer -= dt
      if (state.waveTimer <= 0) {
        spawnWave(state)
        state.phase = 'playing'
      }
      return
    }

    // Dead ship restart
    if (state.ship.dead) {
      deadTimer -= dt
      if (deadTimer <= 0) {
        // V1: auto-restart on all lives lost
        resetGame(state, W, H)
      }
      return
    }

    const speedMult = waveSpeedMult(state.wave)
    updatePhysics(state, input, dt)

    // Firing
    if (state.fireCooldown > 0) state.fireCooldown -= dt
    if (input.space && state.fireCooldown <= 0) {
      state.bullets.push(createBullet(state.ship))
      state.fireCooldown = FIRE_COOLDOWN
    }

    // Remove expired bullets
    state.bullets = state.bullets.filter(b => b.life > 0)

    updateCollisions(state, speedMult)

    // Ship died
    if (state.ship.dead) {
      deadTimer = DEAD_RESTART_DELAY
    }

    // Wave clear
    if (state.asteroids.length === 0 && state.phase === 'playing') {
      state.wave++
      state.phase = 'wave_transition'
      state.waveTimer = WAVE_TRANSITION_TIME
    }
  }

  function render() {
    clearScreen(ctx, W, H)
    drawAsteroids(ctx, state)
    drawBullets(ctx, state)
    drawShip(ctx, state)
    drawHUD(ctx, state)
    if (state.phase === 'wave_transition') drawWaveTransition(ctx, state)
    if (state.phase === 'paused') drawPause(ctx, state)
  }

  function loop(ts: number) {
    const dt = Math.min((ts - lastTime) / 1000, 0.05)
    lastTime = ts
    update(dt)
    render()
    rafId = requestAnimationFrame(loop)
  }

  rafId = requestAnimationFrame(ts => { lastTime = ts; rafId = requestAnimationFrame(loop) })

  // Return cleanup
  return () => {
    cancelAnimationFrame(rafId)
    window.removeEventListener('keydown', e => handleKey(e, true))
    window.removeEventListener('keyup', e => handleKey(e, false))
  }
}

function resetGame(state: GameState, W: number, H: number): void {
  state.asteroids = []
  state.bullets = []
  state.score = 0
  state.lives = 3
  state.wave = 1
  state.phase = 'wave_transition'
  state.waveTimer = WAVE_TRANSITION_TIME
  state.fireCooldown = 0
  respawnShip(state.ship, W / 2, H / 2)
}
