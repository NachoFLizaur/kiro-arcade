import type { PowerUp, PowerUpType } from '../types';

const FALL_SPEED = 30; // px/s
const ROTATE_SPEED = Math.PI / 4; // 45°/s in radians

export function createPowerUp(x: number, y: number): PowerUp {
  const types: PowerUpType[] = ['RAPID_FIRE', 'DOUBLE_SHOT', 'SHIELD'];
  return {
    x,
    y,
    type: types[Math.floor(Math.random() * 3)],
    active: true,
    angle: 0,
  };
}

export function updatePowerUp(p: PowerUp, dt: number): void {
  p.y += FALL_SPEED * dt;
  p.angle += ROTATE_SPEED * dt;
  if (p.y > 700) p.active = false;
}
