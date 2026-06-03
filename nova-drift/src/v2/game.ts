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
import type { Particle } from './particles'
import { emitExplosion, emitThrust, updateParticles, drawParticles } from './particles'
import type { ScreenShake } from './effects'
import { triggerShake, updateShake, applyShake } from './effects'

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
  const particles: Particle[] = []
  const shake: ScreenShake = { magnitude: 0, duration: 0 }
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

  const onKeyDown = (e: KeyboardEvent) => handleKey(e, true)
  const onKeyUp   = (e: KeyboardEvent) => handleKey(e, false)
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)

  function update(dt: number) {
    updateShake(shake, dt)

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
      if (deadTimer <= 0) resetGame(state, W, H)
      return
    }

    const speedMult = waveSpeedMult(state.wave)
    updatePhysics(state, input, dt)

    // Thrust trail
    if (state.ship.thrusting) {
      emitThrust(particles, state.ship.pos.x, state.ship.pos.y, state.ship.angle)
    }

    // Firing
    if (state.fireCooldown > 0) state.fireCooldown -= dt
    if (input.space && state.fireCooldown <= 0) {
      state.bullets.push(createBullet(state.ship))
      state.fireCooldown = FIRE_COOLDOWN
    }

    state.bullets = state.bullets.filter(b => b.life > 0)

    // Snapshot asteroid count to detect destructions
    const prevAsteroids = state.asteroids.slice()
    updateCollisions(state, speedMult)

    // Emit particles for destroyed asteroids + screen shake
    for (const a of prevAsteroids) {
      if (!state.asteroids.includes(a)) {
        emitExplosion(particles, a.pos.x, a.pos.y, a.size)
        const mag = a.size === 'large' ? 8 : a.size === 'medium' ? 4 : 2
        triggerShake(shake, mag, 0.25)
      }
    }

    updateParticles(particles, dt)

    if (state.ship.dead) deadTimer = DEAD_RESTART_DELAY

    // Wave clear
    if (state.asteroids.length === 0 && state.phase === 'playing') {
      state.wave++
      state.phase = 'wave_transition'
      state.waveTimer = WAVE_TRANSITION_TIME
    }
  }

  function loop(ts: number) {
    const dt = Math.min((ts - lastTime) / 1000, 0.05)
    lastTime = ts
    update(dt)
    render(dt)
    rafId = requestAnimationFrame(loop)
  }

  function render(dt: number) {
    ctx.save()
    clearScreen(ctx, W, H, dt)
    applyShake(ctx, shake)
    drawAsteroids(ctx, state)
    drawBullets(ctx, state)
    drawParticles(ctx, particles)
    drawShip(ctx, state)
    ctx.restore()
    drawHUD(ctx, state)
    if (state.phase === 'wave_transition') drawWaveTransition(ctx, state)
    if (state.phase === 'paused') drawPause(ctx, state)
  }

  rafId = requestAnimationFrame(ts => { lastTime = ts; rafId = requestAnimationFrame(loop) })

  return () => {
    cancelAnimationFrame(rafId)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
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
