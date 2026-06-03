import { startGame } from './game';

// Signal to menu that V2 is available
(window as Window & { __V2_READY__?: boolean }).__V2_READY__ = true;

export function start(canvas: HTMLCanvasElement): () => void {
  return startGame(canvas);
}
