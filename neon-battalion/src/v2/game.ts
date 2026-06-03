import { createCannon, updateCannon, tryFire, respawnCannon, isInvulnerable, CANNON_Y } from './entities/cannon';
import type { Cannon } from './entities/cannon';
import { createFormation, updateFormation, onInvaderKilled, allDead, anyInvaderReachedPlayer } from './entities/formation';
import type { Formation } from './entities/formation';
import { createPlayerBullet, updateBullet } from './entities/bullet';
import type { Bullet } from './entities/bullet';
import { createBarriers } from './entities/barrier';
import type { Barrier } from './entities/barrier';
import { createUFO, updateUFO, UFO_Y } from './entities/ufo';
import type { UFO } from './entities/ufo';
import { bulletVsInvaders, bulletVsCannon, bulletVsBarriers, bulletVsUFO, invaderVsBarriers } from './systems/collision';
import { getWaveConfig } from './systems/wave';
import type { GameState } from './types';
import {
  clearScreen, drawCannon, drawFormation, drawBullets,
  drawBarriers, drawUFO, drawHUD, drawPause, drawWaveTransition,
} from './renderer';
import { createEffects, updateEffects, startShake, applyShake } from './effects';
import type { Effects } from './effects';
import {
  updateParticles, drawParticles,
  emitInvaderExplosion, emitPlayerDeath, emitUFOExplosion,
  emitCannonTrail, emitBulletTrail,
} from './particles';

const HS_KEY = 'neon-battalion-highscore';
const MAX_LIVES = 5;
const EXTRA_LIFE_SCORE = 5000;
const GAME_OVER_DELAY = 2000;
const WAVE_TRANSITION_DELAY = 2000;

const INVADER_COLORS: Record<string, string> = {
  top: '#00ffff',
  middle: '#ff00ff',
  bottom: '#8b5cf6',
};

export function startGame(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')!;

  const keys = { left: false, right: false, space: false };
  let pausePressed = false;
  let backPressed  = false;

  let state: GameState = makeInitialState();
  let cannon: Cannon   = createCannon();
  let formation: Formation;
  let bullets: Bullet[] = [];
  let barriers: Barrier[] = [];
  let ufo: UFO = createUFO();
  let lastExtraLifeAt = 0;
  let prevCannonX = cannon.x;

  const fx: Effects = createEffects();
  let elapsed = 0; // total seconds for breathing animation

  function makeInitialState(): GameState {
    return {
      score: 0,
      highScore: parseInt(localStorage.getItem(HS_KEY) ?? '0', 10),
      lives: 3,
      wave: 1,
      phase: 'PLAYING',
      transitionTimer: 0,
    };
  }

  function initWave(wave: number): void {
    const cfg = getWaveConfig(wave);
    formation = createFormation(wave, cfg.fireInterval);
    barriers  = createBarriers();
    bullets   = [];
  }

  initWave(1);

  // ── Input ──────────────────────────────────────────────────────────────────
  function onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') keys.left  = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === ' ') { e.preventDefault(); keys.space = true; }
    if (e.key === 'Enter' || e.key === 'Escape') pausePressed = true;
    if (e.key === 'Backspace') backPressed = true;
  }
  function onKeyUp(e: KeyboardEvent): void {
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') keys.left  = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === ' ') keys.space = false;
  }
  function onCanvasClick(e: MouseEvent): void {
    if (state.phase !== 'PAUSED') return;
    const rect = canvas.getBoundingClientRect();
    const my = (e.clientY - rect.top) * (700 / rect.height);
    if (my >= 340 && my <= 385) state.phase = 'PLAYING';
    if (my >= 385 && my <= 425) location.hash = '#/';
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup',   onKeyUp);
  canvas.addEventListener('click',   onCanvasClick);

  // ── Game logic ─────────────────────────────────────────────────────────────
  function update(dt: number, now: number): void {
    prevCannonX = cannon.x;
    updateCannon(cannon, dt, keys.left, keys.right);

    // Cannon trail when moving
    if (cannon.x !== prevCannonX) {
      emitCannonTrail(cannon.x, CANNON_Y);
    }

    // Player shoot (max 1 active player bullet)
    if (keys.space && cannon.alive) {
      if (!bullets.some(b => b.owner === 'player' && b.active) && tryFire(cannon)) {
        bullets.push(createPlayerBullet(cannon.x, CANNON_Y - 15));
      }
    }

    for (const b of bullets) updateBullet(b, dt);

    // Bullet trails
    for (const b of bullets) {
      if (!b.active) continue;
      if (b.owner === 'player') emitBulletTrail(b.pos.x, b.pos.y + b.h / 2, '#ff1493');
      else emitBulletTrail(b.pos.x, b.pos.y - b.h / 2, '#ff00ff');
    }

    bullets = bullets.filter(b => b.active);

    updateFormation(formation, dt, bullets);
    updateUFO(ufo, dt);

    // Collisions: player bullets vs invaders
    for (const hit of bulletVsInvaders(bullets, formation.invaders)) {
      addScore(hit.invader.points);
      onInvaderKilled(formation);
      emitInvaderExplosion(hit.invader.x, hit.invader.y, INVADER_COLORS[hit.invader.type]);
    }

    // Player bullets vs UFO
    for (const _hit of bulletVsUFO(bullets, ufo)) {
      addScore(ufo.points);
      emitUFOExplosion(ufo.x, UFO_Y);
      ufo.active = false;
      ufo.spawnTimer = (20 + Math.random() * 20) * 1000;
    }

    bulletVsBarriers(bullets, barriers);
    bullets = bullets.filter(b => b.active);

    invaderVsBarriers(formation.invaders, barriers);

    // Invader bullets vs cannon
    if (cannon.alive && !isInvulnerable(cannon)) {
      if (bulletVsCannon(bullets, cannon).length > 0) {
        bullets = bullets.filter(b => b.active);
        onCannonHit();
      }
    }

    if (anyInvaderReachedPlayer(formation)) { startGameOver(); return; }
    if (allDead(formation)) { state.phase = 'WAVE_TRANSITION'; state.transitionTimer = WAVE_TRANSITION_DELAY; }

    void now;
  }

  function addScore(pts: number): void {
    state.score += pts;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(HS_KEY, String(state.highScore));
    }
    const threshold = Math.floor(state.score / EXTRA_LIFE_SCORE);
    if (threshold > lastExtraLifeAt && state.lives < MAX_LIVES) {
      state.lives++;
      lastExtraLifeAt = threshold;
    }
  }

  function onCannonHit(): void {
    emitPlayerDeath(cannon.x, CANNON_Y);
    startShake(fx);
    state.lives--;
    if (state.lives <= 0) { startGameOver(); return; }
    respawnCannon(cannon);
  }

  function startGameOver(): void {
    emitPlayerDeath(cannon.x, CANNON_Y);
    startShake(fx);
    state.phase = 'GAME_OVER';
    state.transitionTimer = GAME_OVER_DELAY;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(HS_KEY, String(state.highScore));
    }
  }

  function restart(): void {
    state = makeInitialState();
    lastExtraLifeAt = 0;
    cannon = createCannon();
    ufo    = createUFO();
    initWave(1);
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  function render(now: number): void {
    ctx.save();
    applyShake(ctx, fx);

    clearScreen(ctx, fx.scanOffset);
    drawFormation(ctx, formation, elapsed);
    drawBarriers(ctx, barriers);
    drawBullets(ctx, bullets);
    drawUFO(ctx, ufo);
    drawCannon(ctx, cannon, now);
    drawParticles(ctx);

    ctx.restore();

    drawHUD(ctx, state, cannon);

    if (state.phase === 'PAUSED') {
      drawPause(ctx);
    } else if (state.phase === 'WAVE_TRANSITION') {
      drawWaveTransition(ctx, state.wave + 1);
    } else if (state.phase === 'GAME_OVER') {
      ctx.save();
      ctx.fillStyle = 'rgba(10,10,26,0.7)';
      ctx.fillRect(0, 0, 1000, 700);
      ctx.shadowColor = '#ff1493';
      ctx.shadowBlur = 20;
      ctx.fillStyle = '#ff1493';
      ctx.font = '24px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', 500, 320);
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffffff';
      ctx.font = '12px "Press Start 2P", monospace';
      ctx.fillText(`SCORE: ${state.score}`, 500, 370);
      ctx.restore();
    }
  }

  // ── Loop ───────────────────────────────────────────────────────────────────
  let rafId = 0;
  let lastTime = performance.now();

  function loop(now: number): void {
    rafId = requestAnimationFrame(loop);
    const dt = Math.min((now - lastTime) / 1000, 1 / 30);
    const rawMs = now - lastTime;
    lastTime = now;

    // Consume one-shot inputs
    if (pausePressed) {
      pausePressed = false;
      if (state.phase === 'PLAYING') state.phase = 'PAUSED';
      else if (state.phase === 'PAUSED') state.phase = 'PLAYING';
    }
    if (backPressed) {
      backPressed = false;
      if (state.phase === 'PAUSED') location.hash = '#/';
    }

    if (state.phase === 'PLAYING') {
      elapsed += dt;
      update(dt, now);
      updateEffects(fx, dt);
      updateParticles(dt);
    } else if (state.phase === 'WAVE_TRANSITION') {
      updateEffects(fx, dt);
      updateParticles(dt);
      state.transitionTimer -= rawMs;
      if (state.transitionTimer <= 0) {
        state.wave++;
        initWave(state.wave);
        state.phase = 'PLAYING';
      }
    } else if (state.phase === 'GAME_OVER') {
      updateEffects(fx, dt);
      updateParticles(dt);
      state.transitionTimer -= rawMs;
      if (state.transitionTimer <= 0) restart();
    }

    render(now);
  }

  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup',   onKeyUp);
    canvas.removeEventListener('click',   onCanvasClick);
  };
}
