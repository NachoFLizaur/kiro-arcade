export interface ScreenShake {
  magnitude: number
  duration: number
}

export function triggerShake(shake: ScreenShake, magnitude: number, duration: number): void {
  if (magnitude > shake.magnitude) {
    shake.magnitude = magnitude
    shake.duration = duration
  }
}

export function updateShake(shake: ScreenShake, dt: number): void {
  if (shake.duration > 0) {
    shake.duration -= dt
    if (shake.duration < 0) { shake.duration = 0; shake.magnitude = 0 }
  }
}

export function applyShake(ctx: CanvasRenderingContext2D, shake: ScreenShake): void {
  if (shake.duration <= 0) return
  const intensity = shake.magnitude * (shake.duration > 0 ? 1 : 0)
  const ox = (Math.random() * 2 - 1) * intensity
  const oy = (Math.random() * 2 - 1) * intensity
  ctx.translate(ox, oy)
}
