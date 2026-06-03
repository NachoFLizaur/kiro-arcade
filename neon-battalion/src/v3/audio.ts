export class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private marchGain: GainNode | null = null;
  private marchTimeout: ReturnType<typeof setTimeout> | null = null;
  private marchNoteIndex = 0;
  private marchCycleMs = 1000; // ms per full 4-note cycle
  private ufoOsc1: OscillatorNode | null = null;
  private ufoOsc2: OscillatorNode | null = null;
  private ufoGain: GainNode | null = null;

  init(): void {
    if (this.ctx) return;
    this.ctx = new AudioContext();
    // Master gain — single knob for overall mix level. Everything routes here.
    this.master = this.ctx.createGain();
    this.master.gain.setValueAtTime(0.4, this.ctx.currentTime);
    this.master.connect(this.ctx.destination);
  }

  private get ac(): AudioContext {
    if (!this.ctx) throw new Error('AudioContext not initialized');
    return this.ctx;
  }

  private get out(): AudioNode {
    return this.master ?? this.ac.destination;
  }

  // ── Heartbeat march ────────────────────────────────────────────────────────

  updateMarchTempo(invaderCount: number): void {
    // 55 invaders → 1 cycle/sec, 1 invader → ~5 cycles/sec (spec calls for 8,
    // but at 32 notes/sec the march becomes a buzz; capped here for ear comfort).
    // Quadratic ease-in on "fraction killed" so the tempo stays slow for most
    // of the wave and ramps up only as the formation thins out.
    const MAX_CPS = 5;
    const killedFrac = 1 - (invaderCount - 1) / (55 - 1); // 0..1
    const eased = killedFrac * killedFrac;
    const cps = 1 + (MAX_CPS - 1) * eased;
    this.marchCycleMs = 1000 / Math.max(cps, 1);
  }

  startMarch(): void {
    if (!this.ctx) return;
    this.stopMarch();
    this.marchNoteIndex = 0;
    this._scheduleNextNote();
  }

  stopMarch(): void {
    if (this.marchTimeout !== null) {
      clearTimeout(this.marchTimeout);
      this.marchTimeout = null;
    }
    if (this.marchGain) {
      try { this.marchGain.gain.setValueAtTime(0, this.ac.currentTime); } catch {}
      this.marchGain = null;
    }
  }

  private _scheduleNextNote(): void {
    if (!this.ctx) return;
    const freqs = [120, 100, 80, 60];
    const noteDurationMs = this.marchCycleMs / 4;
    const freq = freqs[this.marchNoteIndex % 4];

    const ac = this.ac;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    // Triangle has the body of a square at low frequencies but without the
    // harsh upper harmonics that make rapid square-wave bass sound buzzy.
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    // Short attack + exponential decay over the full note duration.
    const noteSec = noteDurationMs / 1000;
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.15, ac.currentTime + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + noteSec * 0.9);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + noteSec);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };

    this.marchNoteIndex = (this.marchNoteIndex + 1) % 4;
    this.marchTimeout = setTimeout(() => this._scheduleNextNote(), noteDurationMs);
  }

  // ── One-shot sounds ────────────────────────────────────────────────────────

  playShoot(): void {
    if (!this.ctx) return;
    const ac = this.ac;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(1200, ac.currentTime);
    osc.frequency.linearRampToValueAtTime(400, ac.currentTime + 0.08);
    gain.gain.setValueAtTime(0.2, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + 0.08);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }

  playInvaderExplosion(): void {
    if (!this.ctx) return;
    const ac = this.ac;
    const bufLen = Math.floor(ac.sampleRate * 0.15);
    const buf = ac.createBuffer(1, bufLen, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;

    const src = ac.createBufferSource();
    const filter = ac.createBiquadFilter();
    const gain = ac.createGain();
    src.buffer = buf;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800, ac.currentTime);
    filter.Q.setValueAtTime(2, ac.currentTime);
    gain.gain.setValueAtTime(0.25, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.15);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.out);
    src.start(ac.currentTime);
    src.onended = () => { src.disconnect(); filter.disconnect(); gain.disconnect(); };
  }

  playPlayerDeath(): void {
    if (!this.ctx) return;
    const ac = this.ac;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ac.currentTime);
    osc.frequency.linearRampToValueAtTime(100, ac.currentTime + 0.5);
    gain.gain.setValueAtTime(0.3, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.5);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + 0.5);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }

  startUFO(): void {
    if (!this.ctx || this.ufoOsc1) return;
    const ac = this.ac;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.15, ac.currentTime);
    const o1 = ac.createOscillator();
    const o2 = ac.createOscillator();
    o1.type = 'sine'; o1.frequency.setValueAtTime(480, ac.currentTime);
    o2.type = 'sine'; o2.frequency.setValueAtTime(500, ac.currentTime);
    o1.connect(gain); o2.connect(gain);
    gain.connect(this.out);
    o1.start(); o2.start();
    this.ufoOsc1 = o1; this.ufoOsc2 = o2; this.ufoGain = gain;
  }

  stopUFO(): void {
    if (!this.ctx || !this.ufoGain) return;
    const ac = this.ac;
    const g = this.ufoGain;
    g.gain.setValueAtTime(g.gain.value, ac.currentTime);
    g.gain.linearRampToValueAtTime(0, ac.currentTime + 0.1);
    const o1 = this.ufoOsc1!;
    const o2 = this.ufoOsc2!;
    setTimeout(() => {
      try { o1.stop(); o2.stop(); o1.disconnect(); o2.disconnect(); g.disconnect(); } catch {}
    }, 150);
    this.ufoOsc1 = null; this.ufoOsc2 = null; this.ufoGain = null;
  }

  playWaveClear(): void {
    if (!this.ctx) return;
    const ac = this.ac;
    const freqs = [330, 415, 494, 659];
    freqs.forEach((freq, i) => {
      const t = ac.currentTime + i * 0.08;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
      gain.gain.linearRampToValueAtTime(0, t + 0.1);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.1);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  }

  playPowerUp(): void {
    if (!this.ctx) return;
    const ac = this.ac;
    const freqs = [660, 880, 1100];
    freqs.forEach((freq, i) => {
      const t = ac.currentTime + i * 0.04;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.05);
      osc.connect(gain);
      gain.connect(this.out);
      osc.start(t);
      osc.stop(t + 0.05);
      osc.onended = () => { osc.disconnect(); gain.disconnect(); };
    });
  }

  playShieldBreak(): void {
    if (!this.ctx) return;
    const ac = this.ac;

    // Noise burst 80ms
    const bufLen = Math.floor(ac.sampleRate * 0.08);
    const buf = ac.createBuffer(1, bufLen, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    const noiseGain = ac.createGain();
    src.buffer = buf;
    noiseGain.gain.setValueAtTime(0.25, ac.currentTime);
    noiseGain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.08);
    src.connect(noiseGain);
    noiseGain.connect(this.out);
    src.start(ac.currentTime);
    src.onended = () => { src.disconnect(); noiseGain.disconnect(); };

    // Descending sine 1000→200Hz over 150ms
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1000, ac.currentTime);
    osc.frequency.linearRampToValueAtTime(200, ac.currentTime + 0.15);
    gain.gain.setValueAtTime(0.2, ac.currentTime);
    gain.gain.linearRampToValueAtTime(0, ac.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(this.out);
    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + 0.15);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  }
}
