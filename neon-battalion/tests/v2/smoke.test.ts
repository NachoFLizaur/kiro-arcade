import { describe, it, expect, beforeAll } from 'vitest';

// Smoke test: importing src/v2/index.ts sets window.__V2_READY__ = true
// and exports a start(canvas) function.
//
// The module references `window` at import time. In Node/Vitest (node env)
// `window` is undefined, so we polyfill it before importing.

describe('V2 index — __V2_READY__ and start() contract', () => {
  beforeAll(() => {
    // Polyfill window for the module-level assignment
    if (typeof globalThis.window === 'undefined') {
      (globalThis as Record<string, unknown>).window = globalThis;
    }
  });

  it('sets window.__V2_READY__ = true on import', async () => {
    await import('../../src/v2/index');
    const w = globalThis as Record<string, unknown>;
    expect(w.__V2_READY__).toBe(true);
  });

  it('exports a start function', async () => {
    const mod = await import('../../src/v2/index');
    expect(typeof mod.start).toBe('function');
  });

  it('start() accepts a canvas argument (function arity >= 1)', async () => {
    const mod = await import('../../src/v2/index');
    expect(mod.start.length).toBeGreaterThanOrEqual(1);
  });
});
