import { clampProgress, EFFECT_DURATION, schedule, type ParticlePool } from './engine'
import { type Scene } from './scene'

export function solidScale(seconds: number) {
  return 1 - 0.6 * clampProgress(seconds / EFFECT_DURATION)
}

export function dissolveEmitter(origin: NonNullable<Scene['gasOrigin']>, pool: ParticlePool, random: () => number) {
  return schedule(0.16, 4, (start) => {
    pool.emit({
      kind: 'dissolveBubble', start, life: 0.58 + random() * 0.3, x: origin.x + (random() - 0.5) * 44,
      y: origin.y - 10, size: 1.4 + random() * 1.7, drift: 3 + random() * 6,
      phase: random() * Math.PI * 2, color: '#fff',
    })
  })
}
