import { schedule, type Particle, type ParticlePool } from './engine'
import { CENTER, NECK } from './scene'

export function shakeOffset(seconds: number, simplified: boolean) {
  return simplified || seconds >= 2 ? 0 : Math.sin(seconds * Math.PI * 16) * 3
}

export function splashEmitter(color: string, pool: ParticlePool, random: () => number) {
  return schedule(0.07, 1.5, (start) => {
    pool.emit({
      kind: 'splash', start, life: 0.48 + random() * 0.3, x: CENTER + (random() - 0.5) * 19,
      y: NECK, size: 2.5 + random() * 4, drift: (random() - 0.5) * 215, phase: 96 + random() * 73, color,
    })
  })
}

export function drawSplash(context: CanvasRenderingContext2D, particle: Particle, progress: number) {
  context.globalAlpha = (1 - progress) * 0.85
  context.fillStyle = particle.color
  context.beginPath()
  context.ellipse(particle.x + particle.drift * progress, particle.y + particle.phase * (progress ** 2 - progress),
    particle.size, particle.size * 1.35, particle.drift / 110, 0, Math.PI * 2)
  context.fill()
}
