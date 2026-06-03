export interface Vec2 { x: number; y: number; }

export interface AABB {
  x: number; // left
  y: number; // top
  w: number;
  h: number;
}

export type InvaderType = 'top' | 'middle' | 'bottom';
export type BulletOwner = 'player' | 'invader';
export type GamePhase = 'PLAYING' | 'PAUSED' | 'GAME_OVER' | 'WAVE_TRANSITION';

export interface GameState {
  score: number;
  highScore: number;
  lives: number;
  wave: number;
  phase: GamePhase;
  /** ms remaining in current transition (WAVE_TRANSITION / GAME_OVER delay) */
  transitionTimer: number;
}
