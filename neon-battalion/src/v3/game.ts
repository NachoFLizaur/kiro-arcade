import { createCannon, updateCannon, respawnCannon, isInvulnerable, CANNON_Y } from './entities/cannon';
import type { Cannon } from './entities/cannon';
import { createFormation, updateFormation, onInvaderKilled, allDead, anyInvaderReachedPlayer } from './entities/formation';
import type { Formation } from './entities/formation';
import { createPlayerBullet, updateBullet } from './entities/bullet';
import type { Bullet } from './entities/bullet';
import { createBarriers } from './entities/barrier';
import type { Barrier } from './entities/barrier';
import { createUFO, updateUFO, UFO_Y } from './entities/ufo';
import type { UFO } from './entities/ufo';
import { bulletVsInvaders, bulletVsCannon, bulletVsBarriers, bulletVsUFO, invaderVsBarriers, powerUpVsCannon } from './systems/collision';
import { getWaveConfig } from './systems/wave';
import type { GameState, PowerUp, ActivePowerUp } from './types';
import {
  clearScreen, drawCannon, drawFormation, drawBullets,
  drawBarriers, drawUFO, drawHUD, drawPause, drawWaveTransition, drawPowerUp,
} from './renderer';
import { createEffects, updateEffects, startShake, applyShake } from './effects';
import type { Effects } from './effects';
import {
  updateParticles, drawParticles,
  emitInvaderExplosion, emitPlayerDeath, emitUFOExplosion,
  emitCannonTrail, emitBulletTrail, emitPowerUpCollect,
} from './particles';
import { AudioManager } from './audio';
import { drawStartScreen, drawGameOverScreen, updateSilhouettes } from './screens';
import { createPowerUp, updatePowerUp } from './entities/powerup';

const HS_KEY = 'neon-battalion-highscore';
const MAX_LIVES = 5;
const EXTRA_LIFE_SCORE = 5000;
const WAVE_TRANSITION_DELAY = 2000;
const GAME_OVER_FADE_DURATION = 500; // ms

const INVADER_COLORS: Record<string, string> = {
  top: '#00ffff',
  middle: '#ff00ff',
  bottom: '#8b5cf6',
};

export function startGame(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d')!;
  const audio = new AudioManager();

  const keys = { left: false, right: false, space: false };
  let enterPressed = false;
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
  let elapsed = 0;

  // Power-up state
  let fallingPowerUp: PowerUp | null = null;
  let activePowerUp: ActivePowerUp | null = null;

  // Game-over fade
  let gameOverFadeAlpha = 0;
  let isNewHighScore = false;

  // Screen elapsed (for blink/pulse on start/gameover screens)
  let screenElapsed = 0;

  function makeInitialState(): GameState {
    return {
      score: 0,
      highScore: parseInt(localStorage.getItem(HS_KEY) ?? '0', 10),
      lives: 3,
      wave: 1,
      phase: 'START_SCREEN',
      transitionTimer: 0,
    };
  }

  function initWave(wave: number): void {
    const cfg = getWaveConfig(wave);
    formation = createFormation(wave, cfg.fireInterval);
    barriers  = createBarriers();
    bullets   = [];
    fallingPowerUp = null;
  }

  initWave(1);

  // ── Input ──────────────────────────────────────────────────────────────────
  function onKeyDown(e: KeyboardEvent): void {
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') keys.left  = true;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
    if (e.key === ' ') { e.preventDefault(); keys.space = true; }
    if (e.key === 'Enter') {
      enterPressed = true;
      pausePressed = true;
      // Init audio on first user gesture
      audio.init();
    }
    if (e.key === 'Escape') pausePressed = true;
    if (e.key === 'Backspace') backPressed = true;
  }
  function onKeyUp(e: KeyboardEvent): void {
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') keys.left  = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
    if (e.key === ' ') keys.space = false;
  }
  function onCanvasClick(e: MouseEvent): void {
    audio.init();
    if (state.phase !== 'PAUSED') return;
    const rect = canvas.getBoundingClientRect();
    const my = (e.clientY - rect.top) * (700 / rect.height);
    if (my >= 340 && my <= 385) resumeFromPause();
    if (my >= 385 && my <= 425) location.hash = '#/';
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup',   onKeyUp);
  canvas.addEventListener('click',   onCanvasClick);

  // ── Power-up helpers ───────────────────────────────────────────────────────
  function activatePowerUp(p: PowerUp): void {
    audio.playPowerUp();
    emitPowerUpCollect(p.x, CANNON_Y, POWERUP_COLORS[p.type]);
    fallingPowerUp = null;
    state.score += 25;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(HS_KEY, String(state.highScore));
    }

    if (p.type === 'RAPID_FIRE') {
      activePowerUp = { type: 'RAPID_FIRE', remainingMs: 8000 };
    } else if (p.type === 'DOUBLE_SHOT') {
      activePowerUp = { type: 'DOUBLE_SHOT', remainingMs: 10000 };
    } else {
      activePowerUp = { type: 'SHIELD', remainingMs: -1 };
    }
  }

  function breakShield(): void {
    activePowerUp = null;
    audio.playShieldBreak();
    cannon.invulTimer = Math.max(cannon.invulTimer, 1000);
  }

  const POWERUP_COLORS: Record<string, string> = {
    RAPID_FIRE: '#ffd700',
    DOUBLE_SHOT: '#ff00ff',
    SHIELD: '#00ffff',
  };

  function getFireCooldown(): number {
    return activePowerUp?.type === 'RAPID_FIRE' ? 100 : 300;
  }

  function getMaxPlayerBullets(): number {
    return activePowerUp?.type === 'RAPID_FIRE' ? 3 : 1;
  }

  // ── Pause / Resume ─────────────────────────────────────────────────────────
  function resumeFromPause(): void {
    state.phase = 'PLAYING';
    audio.startMarch();
    if (ufo.active) audio.startUFO();
  }

  // ── Game logic ─────────────────────────────────────────────────────────────
  function update(dt: number, now: number): void {
    prevCannonX = cannon.x;
    updateCannon(cannon, dt, keys.left, keys.right);

    if (cannon.x !== prevCannonX) emitCannonTrail(cannon.x, CANNON_Y);

    // Player shoot
    if (keys.space && cannon.alive) {
      const playerBulletCount = bullets.filter(b => b.owner === 'player' && b.active).length;
      if (playerBulletCount < getMaxPlayerBullets()) {
        const cooldown = getFireCooldown();
        if (cannon.fireCooldown <= 0) {
          cannon.fireCooldown = cooldown;
          audio.playShoot();
          if (activePowerUp?.type === 'DOUBLE_SHOT') {
            bullets.push(createPlayerBullet(cannon.x - 5, CANNON_Y - 15));
            bullets.push(createPlayerBullet(cannon.x + 5, CANNON_Y - 15));
          } else {
            bullets.push(createPlayerBullet(cannon.x, CANNON_Y - 15));
          }
        }
      }
    }

    for (const b of bullets) updateBullet(b, dt);

    for (const b of bullets) {
      if (!b.active) continue;
      if (b.owner === 'player') emitBulletTrail(b.pos.x, b.pos.y + b.h / 2, '#ff1493');
      else emitBulletTrail(b.pos.x, b.pos.y - b.h / 2, '#ff00ff');
    }

    bullets = bullets.filter(b => b.active);

    updateFormation(formation, dt, bullets);

    // UFO
    const wasUFOActive = ufo.active;
    updateUFO(ufo, dt);
    if (!wasUFOActive && ufo.active) audio.startUFO();
    if (wasUFOActive && !ufo.active) audio.stopUFO();

    // Collisions: player bullets vs invaders
    for (const hit of bulletVsInvaders(bullets, formation.invaders)) {
      addScore(hit.invader.points);
      onInvaderKilled(formation);
      emitInvaderExplosion(hit.invader.x, hit.invader.y, INVADER_COLORS[hit.invader.type]);
      audio.playInvaderExplosion();
      const remaining = formation.invaders.filter(i => i.alive).length;
      audio.updateMarchTempo(remaining);
    }

    // Player bullets vs UFO
    for (const _hit of bulletVsUFO(bullets, ufo)) {
      addScore(ufo.points);
      emitUFOExplosion(ufo.x, UFO_Y);
      audio.stopUFO();
      // Drop power-up
      if (!fallingPowerUp) {
        fallingPowerUp = createPowerUp(ufo.x, UFO_Y);
      }
      ufo.active = false;
      ufo.spawnTimer = (20 + Math.random() * 20) * 1000;
    }

    bulletVsBarriers(bullets, barriers);
    bullets = bullets.filter(b => b.active);
    invaderVsBarriers(formation.invaders, barriers);

    // Invader bullets vs cannon (with shield check)
    if (cannon.alive && !isInvulnerable(cannon)) {
      const hits = bulletVsCannon(bullets, cannon);
      if (hits.length > 0) {
        bullets = bullets.filter(b => b.active);
        if (activePowerUp?.type === 'SHIELD') {
          breakShield();
        } else {
          onCannonHit();
        }
      }
    }

    // Power-up update & collection
    if (fallingPowerUp) {
      updatePowerUp(fallingPowerUp, dt);
      if (!fallingPowerUp.active) {
        fallingPowerUp = null;
      } else if (powerUpVsCannon(fallingPowerUp, cannon)) {
        activatePowerUp(fallingPowerUp);
      }
    }

    // Active power-up timer
    if (activePowerUp && activePowerUp.remainingMs > 0) {
      activePowerUp.remainingMs -= dt * 1000;
      if (activePowerUp.remainingMs <= 0) activePowerUp = null;
    }

    if (anyInvaderReachedPlayer(formation)) { startGameOver(); return; }
    if (allDead(formation)) {
      audio.stopMarch();
      audio.playWaveClear();
      state.phase = 'WAVE_TRANSITION';
      state.transitionTimer = WAVE_TRANSITION_DELAY;
    }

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
    audio.playPlayerDeath();
    audio.stopMarch();
    state.lives--;
    if (state.lives <= 0) { startGameOver(); return; }
    respawnCannon(cannon);
    // Restart march after brief pause
    setTimeout(() => {
      if (state.phase === 'PLAYING') {
        audio.updateMarchTempo(formation.invaders.filter(i => i.alive).length);
        audio.startMarch();
      }
    }, 600);
  }

  function startGameOver(): void {
    emitPlayerDeath(cannon.x, CANNON_Y);
    startShake(fx);
    audio.playPlayerDeath();
    audio.stopMarch();
    audio.stopUFO();
    state.phase = 'GAME_OVER';
    gameOverFadeAlpha = 0;
    isNewHighScore = state.score > 0 && state.score >= state.highScore;
    if (state.score > state.highScore) {
      state.highScore = state.score;
      localStorage.setItem(HS_KEY, String(state.highScore));
    }
    screenElapsed = 0;
  }

  function restart(): void {
    state = makeInitialState();
    state.phase = 'START_SCREEN';
    lastExtraLifeAt = 0;
    cannon = createCannon();
    ufo    = createUFO();
    activePowerUp = null;
    fallingPowerUp = null;
    screenElapsed = 0;
    initWave(1);
  }

  function startPlaying(): void {
    state.phase = 'PLAYING';
    audio.updateMarchTempo(formation.invaders.filter(i => i.alive).length);
    audio.startMarch();
  }

  // ── Render ─────────────────────────────────────────────────────────────────
  function render(now: number): void {
    if (state.phase === 'START_SCREEN') {
      drawStartScreen(ctx, fx.scanOffset, screenElapsed);
      return;
    }

    if (state.phase === 'GAME_OVER') {
      // Draw frozen game frame underneath
      ctx.save();
      applyShake(ctx, fx);
      clearScreen(ctx, fx.scanOffset);
      drawFormation(ctx, formation, elapsed);
      drawBarriers(ctx, barriers);
      drawBullets(ctx, bullets);
      drawUFO(ctx, ufo);
      drawCannon(ctx, cannon, now, activePowerUp);
      if (fallingPowerUp) drawPowerUp(ctx, fallingPowerUp, elapsed);
      drawParticles(ctx);
      ctx.restore();
      drawGameOverScreen(ctx, state.score, state.highScore, isNewHighScore, screenElapsed, gameOverFadeAlpha, fx.scanOffset);
      return;
    }

    ctx.save();
    applyShake(ctx, fx);
    clearScreen(ctx, fx.scanOffset);
    drawFormation(ctx, formation, elapsed);
    drawBarriers(ctx, barriers);
    drawBullets(ctx, bullets);
    drawUFO(ctx, ufo);
    if (fallingPowerUp) drawPowerUp(ctx, fallingPowerUp, elapsed);
    drawCannon(ctx, cannon, now, activePowerUp);
    drawParticles(ctx);
    ctx.restore();

    drawHUD(ctx, state, cannon, activePowerUp, elapsed);

    if (state.phase === 'PAUSED') {
      drawPause(ctx);
    } else if (state.phase === 'WAVE_TRANSITION') {
      drawWaveTransition(ctx, state.wave + 1);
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
    const ep = enterPressed;
    const pp = pausePressed;
    const bp = backPressed;
    enterPressed = false;
    pausePressed = false;
    backPressed  = false;

    if (state.phase === 'START_SCREEN') {
      updateEffects(fx, dt);
      updateSilhouettes(dt);
      screenElapsed += dt;
      if (ep) startPlaying();
    } else if (state.phase === 'PLAYING') {
      if (pp) {
        state.phase = 'PAUSED';
        audio.stopMarch();
        audio.stopUFO();
      } else {
        elapsed += dt;
        update(dt, now);
        updateEffects(fx, dt);
        updateParticles(dt);
      }
    } else if (state.phase === 'PAUSED') {
      if (pp) resumeFromPause();
      if (bp) location.hash = '#/';
    } else if (state.phase === 'WAVE_TRANSITION') {
      updateEffects(fx, dt);
      updateParticles(dt);
      state.transitionTimer -= rawMs;
      if (state.transitionTimer <= 0) {
        state.wave++;
        initWave(state.wave);
        state.phase = 'PLAYING';
        audio.updateMarchTempo(formation.invaders.filter(i => i.alive).length);
        audio.startMarch();
      }
    } else if (state.phase === 'GAME_OVER') {
      updateEffects(fx, dt);
      updateParticles(dt);
      updateSilhouettes(dt);
      screenElapsed += dt;
      gameOverFadeAlpha = Math.min(1, gameOverFadeAlpha + rawMs / GAME_OVER_FADE_DURATION);
      if (ep && gameOverFadeAlpha >= 1) restart();
    }

    render(now);
  }

  rafId = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(rafId);
    audio.stopMarch();
    audio.stopUFO();
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup',   onKeyUp);
    canvas.removeEventListener('click',   onCanvasClick);
  };
}
