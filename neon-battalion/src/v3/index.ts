import { startGame } from './game';

// Signal to menu that V3 is available
(window as Window & { __V3_READY__?: boolean }).__V3_READY__ = true;

export function start(canvas: HTMLCanvasElement): () => void {
  return startGame(canvas);
}
