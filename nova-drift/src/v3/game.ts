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
import { AudioManager } from './audio'
import { createPowerUp, updatePowerUps, drawPowerUps, POWERUP_COLOR } from './entities/powerup'
import { drawStartScreen, drawGameOverScreen, saveHighScore } from './screens'

const WAVE_TRANSITION_TIME = 2
const FIRE_COOLDOWN = 0.2
const POWERUP_COLLECT_RADIUS = 30
const POWERUP_SPAWN_CHANCE = 0.3
const MAX_POWERUPS = 3
const POWERUP_DURATION = 8
const GAME_OVER_FADE = 0.5

export function startGame(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')!
  const W = canvas.width, H = canvas.height
  const audio = new AudioManager()

  const state: GameState = {
    ship: createShip(W / 2, H / 2),
    asteroids: [],
    bullets: [],
    score: 0,
    lives: 3,
    wave: 1,
    phase: 'start',
    waveTimer: WAVE_TRANSITION_TIME,
    fireCooldown: 0,
    canvas,
    powerUps: [],
    activePowerUp: null,
    hasShield: false,
    gameOverTimer: 0,
  }

  const input: InputState = { left: false, right: false, up: false, space: false }
  const particles: Particle[] = []
  const shake: ScreenShake = { magnitude: 0, duration: 0 }
  let lastTime = 0
  let rafId = 0
  let t = 0  // wall time for animations

  function handleKey(e: KeyboardEvent, down: boolean) {
    if (down) audio.init()

    switch (e.code) {
      case 'ArrowLeft': case 'KeyA': input.left = down; break
      case 'ArrowRight': case 'KeyD': input.right = down; break
      case 'ArrowUp': case 'KeyW':
        input.up = down
        if (down && state.phase === 'playing') audio.startThrust()
        else if (!down) audio.stopThrust()
        break
      case 'Space': input.space = down; e.preventDefault(); break
      case 'Enter':
        if (!down) break
        if (state.phase === 'start') {
          state.phase = 'wave_transition'
          state.waveTimer = WAVE_TRANSITION_TIME
        } else if (state.phase === 'playing') {
          audio.stopThrust()
          state.phase = 'paused'
        } else if (state.phase === 'paused') {
          state.phase = 'playing'
          if (input.up) audio.startThrust()
        } else if (state.phase === 'game_over' && state.gameOverTimer <= 0) {
          resetGame(state, W, H)
        }
        break
      case 'Escape':
        if (!down) break
        if (state.phase === 'playing') {
          audio.stopThrust()
          state.phase = 'paused'
        } else if (state.phase === 'paused') {
          state.phase = 'playing'
          if (input.up) audio.startThrust()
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
    t += dt
    updateShake(shake, dt)

    if (state.phase === 'start' || state.phase === 'paused') return

    if (state.phase === 'game_over') {
      if (state.gameOverTimer > 0) state.gameOverTimer -= dt
      updateParticles(particles, dt)
      return
    }

    if (state.phase === 'wave_transition') {
      state.waveTimer -= dt
      if (state.waveTimer <= 0) {
        spawnWave(state)
        state.phase = 'playing'
      }
      return
    }

    // === PLAYING ===
    const speedMult = waveSpeedMult(state.wave)

    // Active power-up timer
    if (state.activePowerUp) {
      state.activePowerUp.timer -= dt
      if (state.activePowerUp.timer <= 0) state.activePowerUp = null
    }

    // Physics — apply speed-boost modifiers to physics module
    const boost = state.activePowerUp?.type === 'speed'
    updatePhysics(state, input, dt, boost ? 1.5 : 1.0, boost ? 1.3 : 1.0)

    // Thrust trail (yellow when speed boost active)
    if (state.ship.thrusting) {
      const thrustColor = boost ? '#ffd700' : undefined
      emitThrust(particles, state.ship.pos.x, state.ship.pos.y, state.ship.angle, thrustColor)
    }

    // Firing
    if (state.fireCooldown > 0) state.fireCooldown -= dt
    if (input.space && state.fireCooldown <= 0 && !state.ship.dead) {
      if (state.activePowerUp?.type === 'triple') {
        for (const offset of [-7.5 * Math.PI / 180, 0, 7.5 * Math.PI / 180]) {
          state.bullets.push(createBullet(state.ship, offset))
        }
      } else {
        state.bullets.push(createBullet(state.ship))
      }
      audio.playShoot()
      state.fireCooldown = FIRE_COOLDOWN
    }

    state.bullets = state.bullets.filter(b => b.life > 0)

    // Snapshot asteroid count to detect destructions
    const prevAsteroids = state.asteroids.slice()
    updateCollisions(state, speedMult)

    // Check shield break
    if ((state as any)._shieldBroke) {
      (state as any)._shieldBroke = false
      audio.playShieldBreak()
    }

    // Process destroyed asteroids
    for (const a of prevAsteroids) {
      if (!state.asteroids.includes(a)) {
        emitExplosion(particles, a.pos.x, a.pos.y, a.size)
        const mag = a.size === 'large' ? 8 : a.size === 'medium' ? 4 : 2
        triggerShake(shake, mag, 0.25)
        audio.playExplosion(a.size)

        // Power-up spawn (30% on large, max 3)
        if (a.size === 'large' && Math.random() < POWERUP_SPAWN_CHANCE && state.powerUps.length < MAX_POWERUPS) {
          state.powerUps.push(createPowerUp(a.pos))
        }
      }
    }

    // Power-up collection
    for (let i = state.powerUps.length - 1; i >= 0; i--) {
      const p = state.powerUps[i]
      const dx = p.pos.x - state.ship.pos.x
      const dy = p.pos.y - state.ship.pos.y
      if (!state.ship.dead && dx * dx + dy * dy < POWERUP_COLLECT_RADIUS * POWERUP_COLLECT_RADIUS) {
        applyPowerUp(state, p.type, particles)
        audio.playPowerUp()
        state.score += 50
        state.powerUps.splice(i, 1)
      }
    }

    updatePowerUps(state.powerUps, dt)
    updateParticles(particles, dt)

    // Ship death handling
    if (state.ship.dead) {
      audio.stopThrust()
      audio.playExplosion('large')
      saveHighScore(state.score)
      state.phase = 'game_over'
      state.gameOverTimer = GAME_OVER_FADE
      return
    }

    // Wave clear
    if (state.asteroids.length === 0 && state.phase === 'playing') {
      audio.playWaveClear()
      state.wave++
      state.phase = 'wave_transition'
      state.waveTimer = WAVE_TRANSITION_TIME
    }
  }

  function applyPowerUp(state: GameState, type: import('./types').PowerUpType, particles: Particle[]): void {
    const color = POWERUP_COLOR[type]
    // 8-particle burst
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      particles.push({
        x: state.ship.pos.x, y: state.ship.pos.y,
        vx: Math.cos(angle) * 80, vy: Math.sin(angle) * 80,
        life: 0.5, maxLife: 0.5, color, size: 3,
      })
    }
    if (type === 'shield') {
      state.hasShield = true
    } else {
      state.activePowerUp = { type, timer: POWERUP_DURATION }
    }
  }

  function loop(ts: number) {
    const dt = Math.min((ts - lastTime) / 1000, 0.05)
    lastTime = ts
    update(dt)
    render()
    rafId = requestAnimationFrame(loop)
  }

  function render() {
    ctx.save()
    if (state.phase === 'start') {
      drawStartScreen(ctx, W, H, t)
      ctx.restore()
      return
    }

    clearScreen(ctx, W, H, 1 / 60)
    applyShake(ctx, shake)
    drawAsteroids(ctx, state)
    drawBullets(ctx, state)
    drawPowerUps(ctx, state.powerUps, t)
    drawParticles(ctx, particles)
    drawShip(ctx, state)
    ctx.restore()
    drawHUD(ctx, state)
    if (state.phase === 'wave_transition') drawWaveTransition(ctx, state)
    if (state.phase === 'paused') drawPause(ctx, state)
    if (state.phase === 'game_over') {
      const fadeAlpha = Math.min(1, 1 - state.gameOverTimer / GAME_OVER_FADE)
      drawGameOverScreen(ctx, W, H, state.score, fadeAlpha, t)
    }
  }

  rafId = requestAnimationFrame(ts => { lastTime = ts; rafId = requestAnimationFrame(loop) })

  return () => {
    cancelAnimationFrame(rafId)
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    audio.stopThrust()
  }
}

function resetGame(state: GameState, W: number, H: number): void {
  state.asteroids = []
  state.bullets = []
  state.powerUps = []
  state.activePowerUp = null
  state.hasShield = false
  state.score = 0
  state.lives = 3
  state.wave = 1
  state.phase = 'wave_transition'
  state.waveTimer = WAVE_TRANSITION_TIME
  state.fireCooldown = 0
  respawnShip(state.ship, W / 2, H / 2)
}
