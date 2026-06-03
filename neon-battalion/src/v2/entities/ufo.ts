export const UFO_W = 40;
export const UFO_H = 16;
export const UFO_Y = 35;
export const UFO_SPEED = 100;
const POINT_VALUES = [50, 100, 150, 300] as const;

export interface UFO {
  x: number;
  vx: number;
  active: boolean;
  points: number;
  /** ms until next spawn attempt */
  spawnTimer: number;
}

export function createUFO(): UFO {
  return {
    x: 0,
    vx: 0,
    active: false,
    points: 0,
    spawnTimer: randomSpawnInterval(),
  };
}

function randomSpawnInterval(): number {
  return (20 + Math.random() * 20) * 1000; // 20-40s in ms
}

export function updateUFO(ufo: UFO, dt: number): void {
  if (ufo.active) {
    ufo.x += ufo.vx * dt;
    // Deactivate when off screen
    if (ufo.x < -UFO_W || ufo.x > 1000 + UFO_W) {
      ufo.active = false;
      ufo.spawnTimer = randomSpawnInterval();
    }
  } else {
    ufo.spawnTimer -= dt * 1000;
    if (ufo.spawnTimer <= 0) spawnUFO(ufo);
  }
}

function spawnUFO(ufo: UFO): void {
  const goRight = Math.random() < 0.5;
  ufo.vx = goRight ? UFO_SPEED : -UFO_SPEED;
  ufo.x  = goRight ? -UFO_W : 1000 + UFO_W;
  ufo.points = POINT_VALUES[Math.floor(Math.random() * POINT_VALUES.length)];
  ufo.active = true;
}
