import type { InvaderType } from '../types';

export const INVADER_W = 30;
export const INVADER_H = 24;

export interface Invader {
  type: InvaderType;
  row: number;
  col: number;
  x: number;
  y: number;
  alive: boolean;
  points: number;
}

export function invaderPoints(type: InvaderType): number {
  if (type === 'top')    return 30;
  if (type === 'middle') return 20;
  return 10;
}

export function rowToType(row: number): InvaderType {
  if (row === 0) return 'top';
  if (row <= 2)  return 'middle';
  return 'bottom';
}
