import { clampProgress, schedule, type Particle, type ParticlePool } from './engine'
import { BOTTOM, CENTER, FLASK_WIDTH, liquidHalfWidth } from './scene'

const SETTLING_START = 2.5
const SETTLING_END = 4.5

export function sedimentTop(x: number, surface: number) {
  const fraction = 0.11 + Math.sin(x / 17) * 0.019 + Math.cos(x / 7) * 0.011
  return BOTTOM - (BOTTOM - surface) * fraction
}

export function settlingY(start: number, x: number, surface: number, progress: number) {
  const elapsed = clampProgress(progress)
  return start + (sedimentTop(x, surface) - start) * elapsed ** 1.2
}

export function precipitateEmitter(color: string, surface: number, pool: ParticlePool, random: () => number) {
  return schedule(0.5 / 54, 0.5, (start) => {
    const depth = random()
    const width = liquidHalfWidth(surface + depth * (BOTTOM - surface)) - 9
    const x = CENTER + (random() * 2 - 1) * width
    pool.emit({
      kind: 'flake', start, life: SETTLING_START + random() * 1.5,
      x, y: surface + depth * (sedimentTop(x, surface) - surface),
      size: 1.6 + random() * 4.4, drift: 4 + random() * 14, phase: random() * Math.PI * 2, color,
    })
  })
}

export function drawFlake(context: CanvasRenderingContext2D, particle: Particle, progress: number, surface: number, simplified: boolean) {
  const x = particle.x + (simplified ? 0 : Math.sin(progress * 10 + particle.phase) * particle.drift * (1 - progress))
  const y = settlingY(particle.y, particle.x, surface, progress)
  context.globalAlpha = 0.88 * clampProgress(progress * 20)
  context.fillStyle = particle.color
  context.beginPath()
  context.ellipse(x, y, particle.size, particle.size * 0.65, particle.phase, 0, Math.PI * 2)
  context.fill()
}

export function drawSediment(context: CanvasRenderingContext2D, color: string, surface: number, seconds: number, simplified: boolean) {
  const cloud = clampProgress(seconds / 0.14) * (1 - clampProgress((seconds - 0.22) / 0.28))
  if (cloud) {
    context.globalAlpha = cloud * 0.23
    if (!simplified) context.filter = 'blur(7px)'
    context.fillStyle = color
    context.fillRect(22, surface + 2, 356, BOTTOM - surface)
    context.filter = 'none'
  }

  const progress = clampProgress((seconds - SETTLING_START) / (SETTLING_END - SETTLING_START))
  if (!progress) return
  context.globalAlpha = 1
  context.fillStyle = color
  context.beginPath()
  context.moveTo(0, BOTTOM)
  for (let x = 0; x <= FLASK_WIDTH; x += 4) {
    context.lineTo(x, BOTTOM + (sedimentTop(x, surface) - BOTTOM) * progress)
  }
  context.lineTo(FLASK_WIDTH, BOTTOM)
  context.closePath()
  context.fill()
}
