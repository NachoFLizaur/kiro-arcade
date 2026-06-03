export interface Vec2 { x: number; y: number }

export interface Ship {
  pos: Vec2
  vel: Vec2
  angle: number        // radians, 0 = up
  thrusting: boolean
  invulnTimer: number  // seconds remaining
  dead: boolean
}

export type AsteroidSize = 'large' | 'medium' | 'small'

export interface Asteroid {
  pos: Vec2
  vel: Vec2
  size: AsteroidSize
  radius: number
  rotation: number     // current angle radians
  rotSpeed: number     // rad/s
  vertices: Vec2[]     // pre-computed irregular polygon points (relative, unit circle)
}

export interface Bullet {
  pos: Vec2
  vel: Vec2
  life: number         // seconds remaining
}

export type PowerUpType = 'shield' | 'triple' | 'speed'

export interface PowerUp {
  pos: Vec2
  type: PowerUpType
  life: number         // seconds remaining (max 10)
  rotation: number
}

export type ActivePowerUp = { type: PowerUpType; timer: number } | null

export type GamePhase = 'start' | 'playing' | 'paused' | 'wave_transition' | 'game_over'

export interface GameState {
  ship: Ship
  asteroids: Asteroid[]
  bullets: Bullet[]
  score: number
  lives: number
  wave: number
  phase: GamePhase
  waveTimer: number    // countdown for wave_transition
  fireCooldown: number // seconds
  canvas: HTMLCanvasElement
  powerUps: PowerUp[]
  activePowerUp: ActivePowerUp
  hasShield: boolean
  gameOverTimer: number  // fade-in countdown
}

export interface InputState {
  left: boolean
  right: boolean
  up: boolean
  space: boolean
}
