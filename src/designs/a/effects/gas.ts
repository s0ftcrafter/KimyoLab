import type { Effect } from '../../../engine/types'
import { clampProgress, GAS_DURATION, gasInterval, schedule, type Particle, type ParticlePool } from './engine'
import { BOTTOM, CENTER, liquidHalfWidth, NECK, type Scene } from './scene'

type Gas = Extract<Effect, { kind: 'gas' }>

export function gasEmitter(
  effect: Gas, scene: Scene, pool: ParticlePool, random: () => number,
  originAt: (seconds: number) => { x: number; y: number } | undefined = () => scene.gasOrigin,
) {
  const interval = gasInterval(effect.intensity)
  const bubble = schedule(interval, GAS_DURATION, (start) => {
    const origin = originAt(start)
    pool.emit({
      kind: 'bubble', start, life: 0.72 + random() * 0.25 + (BOTTOM - scene.surface) / 390,
      x: (origin?.x ?? CENTER) + (random() - 0.5) * (origin ? 28 : 114),
      y: (origin?.y ?? BOTTOM) + (scene.gasOrigin?.floating ? 8 : -8),
      size: 3 + random() * 6, drift: 6 + random() * 9, phase: random() * Math.PI * 2, color: '#fff',
    })
  })
  const vapor = schedule(interval * 3, GAS_DURATION, (start) => {
    pool.emit({
      kind: 'vapor', start, life: 0.8 + random() * 0.2, x: CENTER + (random() - 0.5) * 42,
      y: NECK, size: 9 + random() * 7, drift: (random() - 0.5) * 66, phase: random(), color: effect.color!,
    })
  })

  return (seconds: number) => {
    if (scene.level > 0) bubble(seconds)
    if (effect.color) vapor(seconds)
  }
}

export function drawBubble(context: CanvasRenderingContext2D, particle: Particle, progress: number, surface: number, simplified: boolean) {
  const rise = Math.min(1, progress / 0.86)
  const pop = clampProgress((progress - 0.86) / 0.14)
  const y = particle.y + (surface - particle.y) * rise
  const drift = simplified ? 0 : Math.sin(progress * 13 + particle.phase) * particle.drift
  const width = liquidHalfWidth(y) - particle.size
  const x = CENTER + Math.max(-width, Math.min(width, particle.x - CENTER + drift))
  context.globalAlpha = 0.7 * (1 - pop)
  context.strokeStyle = particle.color
  context.lineWidth = 2
  context.beginPath()
  context.arc(x, y, particle.size * (1 + pop * 0.65), 0, Math.PI * 2)
  context.stroke()
}
