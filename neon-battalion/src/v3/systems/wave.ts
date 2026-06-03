export interface WaveConfig {
  wave: number;
  baseY: number;
  baseSpeed: number;
  fireInterval: number; // ms
}

export function getWaveConfig(wave: number): WaveConfig {
  const baseY = Math.min(80 + (wave - 1) * 20, 200);
  const baseSpeed = 40 * Math.pow(1.1, wave - 1);
  const fireInterval = Math.max(500, 1500 - (wave - 1) * 100);
  return { wave, baseY, baseSpeed, fireInterval };
}
