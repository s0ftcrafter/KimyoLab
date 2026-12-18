import type { Effect } from '../../../engine/types'

export const MAX_PARTICLES = 150
export const COMPACT_MAX_PARTICLES = 60
export const SIMPLIFIED_MAX_PARTICLES = 40
export const COMPACT_SIMPLIFIED_MAX_PARTICLES = 24
export const EFFECT_DURATION = 5
export const GAS_DURATION = 4

const gasIntervals = { low: 0.15, medium: 0.07, high: 0.03 } satisfies Record<Extract<Effect, { kind: 'gas' }>['intensity'], number>

export const clampProgress = (value: number) => Math.max(0, Math.min(1, value))
export const gasInterval = (intensity: keyof typeof gasIntervals) => gasIntervals[intensity]
export const scheduledSpawns = (seconds: number, interval: number, duration: number) =>
  Math.floor((Math.min(Math.max(seconds, 0), duration) + 1e-9) / interval)

export function canvasResolution(width: number, height: number, devicePixelRatio: number) {
  const scale = Math.min(devicePixelRatio, 2)
  return { width: Math.round(width * scale), height: Math.round(height * scale) }
}

function particleLimit(simplified: boolean, compact: boolean) {
  if (simplified) return compact ? COMPACT_SIMPLIFIED_MAX_PARTICLES : SIMPLIFIED_MAX_PARTICLES
  return compact ? COMPACT_MAX_PARTICLES : MAX_PARTICLES
}

export type ParticleKind = 'bubble' | 'dissolveBubble' | 'vapor' | 'flake' | 'splash' | 'smoke'
export interface Particle {
  kind: ParticleKind
  start: number
  life: number
  x: number
  y: number
  size: number
  drift: number
  phase: number
  color: string
}

export class ParticlePool {
  readonly particles: Particle[] = []
  private readonly free: Particle[] = []
  private capacity: number

  constructor(simplified: boolean, compact = false) {
    this.capacity = particleLimit(simplified, compact)
  }

  setBudget(simplified: boolean, compact: boolean) {
    this.capacity = particleLimit(simplified, compact)
    while (this.particles.length > this.capacity) this.free.push(this.particles.pop()!)
  }

  emit(values: Particle) {
    if (this.particles.length === this.capacity) return
    const particle = this.free.pop()
    this.particles.push(particle ? Object.assign(particle, values) : values)
  }

  expire(seconds: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i]
      if (seconds < particle.start + particle.life) continue
      const last = this.particles.pop()!
      if (i < this.particles.length) this.particles[i] = last
      this.free.push(particle)
    }
  }
}

export function randomSequence(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function schedule(interval: number, duration: number, emit: (at: number) => void) {
  let spawned = 0
  return (seconds: number) => {
    const due = scheduledSpawns(seconds, interval, duration)
    while (spawned < due) emit(++spawned * interval)
  }
}
