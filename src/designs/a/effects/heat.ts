import { clampProgress } from './engine'
import { CENTER, NECK } from './scene'

export function drawHeat(context: CanvasRenderingContext2D, seconds: number, simplified: boolean, showSteam: boolean) {
  context.strokeStyle = '#ffb057'
  context.fillStyle = '#ffb057'
  context.globalAlpha = clampProgress((3 - seconds) * 2)
  context.lineWidth = 2
  context.beginPath()
  context.moveTo(352, 303)
  context.lineTo(352, 283)
  context.arc(356, 283, 4, Math.PI, 0)
  context.lineTo(360, 303)
  context.arc(356, 308, 6.4, -0.9, Math.PI + 0.9)
  context.closePath()
  context.stroke()
  context.beginPath()
  context.arc(356, 308, 3, 0, Math.PI * 2)
  context.fill()
  context.beginPath()
  context.moveTo(356, 308)
  context.lineTo(356, 290)
  context.stroke()

  if (!showSteam) return
  context.globalAlpha *= 0.62
  context.strokeStyle = '#f3f6f4'
  for (let i = -1; i <= 1; i++) {
    context.beginPath()
    for (let step = 0; step <= 28; step += 2) {
      const sway = 4 * Math.sin(step / 4.5 + i + (simplified ? 0 : seconds * 8))
      const x = CENTER + i * 18 + sway
      const y = NECK - 8 - step
      if (step === 0) context.moveTo(x, y)
      else context.lineTo(x, y)
    }
    context.stroke()
  }
}
