import { clampProgress, EFFECT_DURATION } from './engine'
import { CENTER } from './scene'

export function drawFlame(context: CanvasRenderingContext2D, color: string, surface: number, seconds: number, simplified: boolean) {
  const life = clampProgress(seconds * 3) * clampProgress((EFFECT_DURATION - seconds) * 1.25)
  context.fillStyle = color
  context.globalAlpha = life * 0.85
  for (let i = 0; i < 5; i++) {
    const x = CENTER + (i - 2) * 16
    const sway = simplified ? 0 : Math.sin(seconds * 10 + i * 1.9) * 8
    const height = 36 + 9 * (2 - Math.abs(i - 2)) + sway
    context.beginPath()
    context.moveTo(x - 13, surface)
    context.bezierCurveTo(x - 16, surface - 18, x + 3, surface - height * 0.65, x + sway, surface - height)
    context.bezierCurveTo(x + 3, surface - 22, x + 20, surface - 17, x + 13, surface)
    context.closePath()
    context.fill()
  }
}
