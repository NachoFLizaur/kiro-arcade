import { showMenu } from './menu';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;

let cleanup: (() => void) | null = null;

async function route(): Promise<void> {
  if (cleanup) { cleanup(); cleanup = null; }

  const hash = window.location.hash;

  if (!hash || hash === '#/' || hash === '#') {
    showMenu();
    return;
  }

  hideMenu();
  const ctx = canvas.getContext('2d')!;

  if (hash === '#/v1') {
    try {
      const mod = await import('./v1/index');
      cleanup = mod.start(canvas) ?? null;
    } catch {
      drawComingSoon(ctx, 'V1');
    }
    return;
  }

  if (hash === '#/v2') {
    try {
      const mod = await import('./v2/index');
      cleanup = mod.start(canvas) ?? null;
    } catch {
      drawComingSoon(ctx, 'V2 — NEON');
    }
    return;
  }

  if (hash === '#/v3') {
    try {
      const mod = await import('./v3/index');
      cleanup = mod.start(canvas) ?? null;
    } catch {
      drawComingSoon(ctx, 'V3 — COMPLETE');
    }
    return;
  }

  showMenu();
}

function hideMenu(): void {
  const overlay = document.getElementById('menu-overlay');
  if (overlay) overlay.classList.remove('active');
}

function drawComingSoon(ctx: CanvasRenderingContext2D, version: string): void {
  ctx.fillStyle = '#0a0a1a';
  ctx.fillRect(0, 0, 1000, 700);
  ctx.fillStyle = '#00ffff';
  ctx.font = '20px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${version} — COMING SOON`, 500, 330);
  ctx.fillStyle = '#aaa';
  ctx.font = '12px "Press Start 2P", monospace';
  ctx.fillText('Click here to go back', 500, 380);
  canvas.onclick = () => { canvas.onclick = null; location.hash = '#/'; };
}

window.addEventListener('hashchange', () => { void route(); });
void route();
