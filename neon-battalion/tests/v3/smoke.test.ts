import { describe, it, expect, beforeAll } from 'vitest';

describe('V3 index — __V3_READY__ and start() contract', () => {
  beforeAll(() => {
    if (typeof globalThis.window === 'undefined') {
      (globalThis as Record<string, unknown>).window = globalThis;
    }
  });

  it('sets window.__V3_READY__ = true on import', async () => {
    await import('../../src/v3/index');
    const w = globalThis as Record<string, unknown>;
    expect(w.__V3_READY__).toBe(true);
  });

  it('exports a start function', async () => {
    const mod = await import('../../src/v3/index');
    expect(typeof mod.start).toBe('function');
  });

  it('start() accepts a canvas argument (function arity >= 1)', async () => {
    const mod = await import('../../src/v3/index');
    expect(mod.start.length).toBeGreaterThanOrEqual(1);
  });
});
