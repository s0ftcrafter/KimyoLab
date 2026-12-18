import { particleProgress, type Particle } from './scene'

export function disk(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) {
  ctx.beginPath()
  ctx.arc(x, y, radius, 0, Math.PI * 2)
  ctx.fill()
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: readonly Particle[], surface: number, seconds: number, reduced: boolean, inside: boolean) {
  for (const particle of particles) {
    const { kind, size, color, x, variation } = particle
    if (inside !== (kind === 'bubble' || kind === 'sediment' || kind === 'deposit')) continue
    const progress = particleProgress(particle, seconds, reduced)
    if (progress === null) continue

    ctx.fillStyle = color
    if (kind === 'bubble') {
      const px = 180 + x * (76 - progress * 18) + Math.sin(progress * 8 + variation * 14) * 7
      const py = 322 - progress * (322 - surface)
      ctx.globalAlpha = (1 - progress * 0.48) * 0.86
      ctx.strokeStyle = color
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(px, py, size * (0.65 + progress * 0.7), 0, Math.PI * 2)
      ctx.stroke()
      disk(ctx, px - size * 0.25, py - size * 0.35, 1.05)
    } else if (kind === 'sediment') {
      const px = 180 + x * (57 + progress * 41)
      const py = surface + 13 + (328 + variation * 9 - surface - 13) * progress ** 1.4
      ctx.globalAlpha = Math.min(1, 0.23 + progress * 1.8)
      disk(ctx, px, py, size * 0.63)
    } else if (kind === 'deposit') {
      ctx.globalAlpha = 0.3 + 0.7 * progress
      const px = 180 + x * 88
      const py = 330 - variation * 15 + Math.abs(x) * 4
      ctx.fillRect(px, py, size * (0.9 + progress * 0.4), size * 0.65)
    } else if (kind === 'splash') {
      ctx.globalAlpha = 0.85 * (1 - progress * 0.5)
      disk(ctx, 180 + x * (25 + progress * 78), surface - Math.sin(progress * Math.PI) * (24 + variation * 76), size * 0.72)
    } else if (kind === 'spark') {
      ctx.globalAlpha = 0.85 * (1 - progress)
      const px = 180 + x * (17 + progress * 38)
      const py = surface - progress * (30 + variation * 85)
      ctx.fillRect(px, py, size * 0.62, size * 1.1)
    } else {
      const spread = kind === 'smoke' ? 59 : 48
      const px = 180 + x * (4 + progress * spread) + progress * progress * 12
      const py = 110 - progress * (65 + variation * 36)
      ctx.globalAlpha = progress * (1 - progress) * (kind === 'smoke' ? 0.92 : 1.14)
      disk(ctx, px, py, size * 0.9 + progress * (12 + variation * 13))
    }
  }
  ctx.globalAlpha = 1
}
