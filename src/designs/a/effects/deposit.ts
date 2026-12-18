import { clampProgress } from './engine'

export function drawDeposit(context: CanvasRenderingContext2D, color: string, x: number, y: number, scale: number, seconds: number) {
  context.save()
  context.translate(x, y)
  context.scale(scale, scale)
  const progress = clampProgress(seconds / 4)
  context.fillStyle = color
  context.globalAlpha = 0.68
  for (let i = 0; i < 22; i++) {
    const growth = clampProgress((progress - i / 31) * 3.5)
    if (!growth) break
    const left = (i * 17) % 43 - 21
    const top = (i * 7) % 17 - 16
    context.beginPath()
    context.ellipse(left, top, growth * 5, growth * 3, 0, 0, Math.PI * 2)
    context.fill()
  }
  context.restore()
}
