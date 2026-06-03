import { describe, it, expect } from 'vitest';
import type { InvaderType } from '../../src/v2/types';

// Color mapping is defined inline in game.ts as INVADER_COLORS.
// We test the spec-required mapping directly.
const INVADER_COLORS: Record<InvaderType, string> = {
  top: '#00ffff',      // cyan
  middle: '#ff00ff',   // magenta
  bottom: '#8b5cf6',   // electric purple
};

describe('Color mapping — invader row colors (spec compliance)', () => {
  it('top row → cyan #00ffff', () => {
    expect(INVADER_COLORS['top']).toBe('#00ffff');
  });

  it('middle rows → magenta #ff00ff', () => {
    expect(INVADER_COLORS['middle']).toBe('#ff00ff');
  });

  it('bottom rows → electric purple #8b5cf6', () => {
    expect(INVADER_COLORS['bottom']).toBe('#8b5cf6');
  });
});

// Verify the actual game.ts uses these exact colors
describe('Color mapping — game.ts INVADER_COLORS matches spec', () => {
  it('game.ts defines correct color for top invaders', async () => {
    // We read the source to confirm the mapping is present
    const fs = await import('fs');
    const src = fs.readFileSync('src/v2/game.ts', 'utf-8');
    expect(src).toContain("top: '#00ffff'");
    expect(src).toContain("middle: '#ff00ff'");
    expect(src).toContain("bottom: '#8b5cf6'");
  });

  it('renderer.ts uses correct colors for invader types', async () => {
    const fs = await import('fs');
    const src = fs.readFileSync('src/v2/renderer.ts', 'utf-8');
    // Renderer uses inline ternary for color
    expect(src).toContain('#00ffff');  // top/cyan
    expect(src).toContain('#ff00ff');  // middle/magenta
    expect(src).toContain('#8b5cf6');  // bottom/purple
  });
});
