import { startGame } from './game';

export function start(canvas: HTMLCanvasElement): () => void {
  return startGame(canvas);
}
