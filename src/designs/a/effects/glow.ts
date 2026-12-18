import { clampProgress, EFFECT_DURATION } from './engine'
import { CENTER } from './scene'

export function drawGlow(context: CanvasRenderingContext2D, surface: number, seconds: number, simplified: boolean) {
  const y = surface - 10
  const life = clampProgress(seconds * 3) * clampProgress((EFFECT_DURATION - seconds) * 1.25)
  context.globalAlpha = life * (simplified ? 0.58 : 0.65 + Math.sin(seconds * Math.PI * 2.4) * 0.18)
  const glow = context.createRadialGradient(CENTER, y, 0, CENTER, y, 87)
  glow.addColorStop(0, '#fff2a0')
  glow.addColorStop(0.3, '#ffd23f99')
  glow.addColorStop(0.65, '#ff9a4533')
  glow.addColorStop(1, '#ff9a4500')
  context.fillStyle = glow
  context.fillRect(CENTER - 87, y - 87, 174, 174)
}
