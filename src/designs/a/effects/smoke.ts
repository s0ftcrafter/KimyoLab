import { schedule, type Particle, type ParticlePool } from './engine'
import { CENTER, NECK } from './scene'

export function smokeEmitter(color: string, pool: ParticlePool, random: () => number) {
  return schedule(0.08, 1.6, (start) => {
    pool.emit({
      kind: 'smoke', start, life: 3, x: CENTER + (random() - 0.5) * 34, y: NECK + 3,
      size: 7 + random() * 8, drift: (random() - 0.5) * 112, phase: random(), color,
    })
  })
}

export function drawCloud(context: CanvasRenderingContext2D, particle: Particle, progress: number, simplified: boolean) {
  const x = particle.x + particle.drift * progress
  const y = particle.y - (27 + particle.phase * 12) * progress
  const radius = particle.size + progress * 15
  context.globalAlpha = 0.46 * Math.sin(progress * Math.PI)
  if (!simplified) context.filter = 'blur(3px)'
  context.fillStyle = particle.color
  context.beginPath()
  context.ellipse(x, y, radius, radius * 0.62, particle.drift / 130, 0, Math.PI * 2)
  context.fill()
  context.filter = 'none'
}
