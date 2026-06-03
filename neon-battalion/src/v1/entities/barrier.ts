export const BLOCK_SIZE = 4;
const COLS = 20;
const ROWS = 16;
export const BARRIER_W = COLS * BLOCK_SIZE; // 80
export const BARRIER_H = ROWS * BLOCK_SIZE; // 64
export const BARRIER_Y = 560;

export interface Barrier {
  /** top-left x of barrier */
  x: number;
  /** top-left y of barrier */
  y: number;
  /** flat array [row * COLS + col] = alive */
  blocks: boolean[];
}

/** Build classic arch shape: rectangular with a bite from bottom-center */
function buildArchBlocks(): boolean[] {
  const blocks = new Array<boolean>(ROWS * COLS).fill(true);
  // Arch cutout: bottom 5 rows, center 8 columns
  const cutStartCol = 6;
  const cutEndCol   = 14;
  const cutStartRow = ROWS - 5;
  for (let r = cutStartRow; r < ROWS; r++) {
    for (let c = cutStartCol; c < cutEndCol; c++) {
      blocks[r * COLS + c] = false;
    }
  }
  return blocks;
}

export function createBarriers(): Barrier[] {
  // 4 barriers evenly spaced: positions at ~150, 317, 483, 650 (centered in 4 zones)
  const barriers: Barrier[] = [];
  const zoneW = 1000 / 4;
  for (let i = 0; i < 4; i++) {
    const cx = zoneW * i + zoneW / 2;
    barriers.push({
      x: Math.round(cx - BARRIER_W / 2),
      y: BARRIER_Y,
      blocks: buildArchBlocks(),
    });
  }
  return barriers;
}

/** Damage all blocks within radius of world point (px, py). Returns true if any block was destroyed. */
export function damageAt(barrier: Barrier, px: number, py: number, radius: number): boolean {
  let hit = false;
  const bx = px - barrier.x;
  const by = py - barrier.y;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const idx = r * COLS + c;
      if (!barrier.blocks[idx]) continue;
      const cx = c * BLOCK_SIZE + BLOCK_SIZE / 2;
      const cy = r * BLOCK_SIZE + BLOCK_SIZE / 2;
      if (Math.abs(bx - cx) <= radius && Math.abs(by - cy) <= radius) {
        barrier.blocks[idx] = false;
        hit = true;
      }
    }
  }
  return hit;
}

/** Returns world-space AABB of each alive block */
export function getAliveBlockAABBs(barrier: Barrier): Array<{ x: number; y: number; w: number; h: number }> {
  const result = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (!barrier.blocks[r * COLS + c]) continue;
      result.push({
        x: barrier.x + c * BLOCK_SIZE,
        y: barrier.y + r * BLOCK_SIZE,
        w: BLOCK_SIZE,
        h: BLOCK_SIZE,
      });
    }
  }
  return result;
}
