import type { Effect, ReactionResult, Substance } from '../../../engine'

export const MAX_PARTICLES = 150
export const MOTION_END = 5.2
const CLEAR = '#7bcada'
type Gas = Extract<Effect, { kind: 'gas' }>
type ParticleKind = 'bubble' | 'vapor' | 'sediment' | 'deposit' | 'splash' | 'smoke' | 'spark'

interface Recipe {
  kind: ParticleKind
  color: string
  count: number
  delay: number
  duration: number
}

export interface Particle {
  kind: ParticleKind
  color: string
  x: number
  variation: number
  size: number
  start: number
  end: number
}

const bubbleCounts: Record<Gas['intensity'], number> = { low: 12, medium: 25, high: 42 }

export function unit(value: number) {
  return Math.max(0, Math.min(1, value))
}

export function mixColor(from: string, to: string, fraction: number) {
  const a = Number.parseInt(from.slice(1), 16)
  const b = Number.parseInt(to.slice(1), 16)
  const progress = unit(fraction)
  const channels = [16, 8, 0].map((shift) => {
    const start = (a >> shift) & 255
    const end = (b >> shift) & 255
    return Math.round(start + (end - start) * progress).toString(16).padStart(2, '0')
  })
  return `#${channels.join('')}`
}

function recipes(effects: readonly Effect[], liquid: boolean, flameColor: string): Recipe[] {
  return effects.flatMap((effect): Recipe[] => {
    switch (effect.kind) {
      case 'gas': {
        const count = bubbleCounts[effect.intensity]
        const particles: Recipe[] = liquid ? [
          { kind: 'bubble', color: effect.color ?? '#d3f9ff', count, delay: 2.7, duration: 1.6 },
        ] : []
        if (!liquid || effect.color) {
          particles.push({ kind: 'vapor', color: effect.color ?? '#c8edf2', count: Math.ceil(count / 3), delay: 2.7, duration: 1.9 })
        }
        return particles
      }
      case 'precipitate':
        return [{ kind: 'sediment', color: effect.color, count: 38, delay: 0.5, duration: 2.2 }]
      case 'deposit':
        return [{ kind: 'deposit', color: effect.color, count: 22, delay: 1.8, duration: 0.8 }]
      case 'vigorous':
        return [{ kind: 'splash', color: '#c6fff2', count: 24, delay: 1.2, duration: 0.9 }]
      case 'smoke':
        return [{ kind: 'smoke', color: '#b9c2ce', count: 18, delay: 2.4, duration: 2.4 }]
      case 'flame':
      case 'glow':
        return [{ kind: 'spark', color: flameColor, count: 12, delay: 1.4, duration: 0.9 }]
      case 'color':
      case 'dissolve':
      case 'heat':
        return []
    }
  })
}

export function makeParticles(effects: readonly Effect[], liquid: boolean, flameColor: string, seed: number, simplified: boolean) {
  const groups = recipes(effects, liquid, flameColor)
  const total = groups.reduce((count, group) => count + group.count, 0)
  const fraction = Math.min(simplified ? 0.3 : 1, MAX_PARTICLES / total)
  let state = seed >>> 0
  function random() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }

  return groups.flatMap((group) => Array.from({ length: Math.floor(group.count * fraction) }, (): Particle => {
    const start = 0.08 + random() * group.delay
    return {
      kind: group.kind, color: group.color, start, end: start + group.duration * (0.6 + random() * 0.4),
      x: random() * 2 - 1, variation: random(), size: 1.8 + random() * 4.4,
    }
  }))
}

export function particleProgress(particle: Particle, seconds: number, reduced: boolean) {
  const settled = particle.kind === 'sediment' || particle.kind === 'deposit'
  if (reduced) return settled ? 1 : 0.25 + 0.55 * particle.variation
  if (seconds < particle.start || (!settled && seconds >= particle.end)) return null
  return unit((seconds - particle.start) / (particle.end - particle.start))
}

export function prepareScene(contents: readonly Substance[], result: ReactionResult | null, seed: number) {
  const effects = result?.effects ?? []
  const kinds = new Set(effects.map(({ kind }) => kind))
  const liquids = contents.filter(({ state }) => state === 'liquid' || state === 'solution')
  const solids = contents.filter(({ state }) => state === 'solid')
  const colorEffect = effects.find((effect) => effect.kind === 'color')
  const target = colorEffect?.to ?? result?.solutionColor ?? CLEAR
  const hasLiquid = liquids.length > 0 || Boolean(colorEffect || result?.solutionColor || result?.products.includes('H2O'))
  const source = liquids[0] ? mixColor(CLEAR, liquids[0].color, 0.38) : CLEAR
  const reactants = new Set(result?.reactants)
  const reactingSolids = solids.filter(({ formula }) => reactants.has(formula))
  const reactingElements = reactingSolids.filter((substance) => substance.kind === 'element')
  const dissolving = new Set(kinds.has('dissolve') ? (reactingElements.length ? reactingElements : reactingSolids).map(({ id }) => id) : [])
  const surfaceMetals = kinds.has('vigorous') && reactants.has('H2O')
    ? reactingElements.filter(({ category }) => category === 'alkali-metal').map(({ id }) => id) : []
  const glowColor = reactants.has('K') ? '#be96ff' : reactants.has('Na') ? '#ffe25f' : '#ffab62'

  return {
    effects, kinds, solids, dissolving, surfaceMetals, seed, hasLiquid, glowColor,
    surface: 265 - Math.min(3, Math.max(0, liquids.length - 1) + contents.length / 3) * 13,
    source, target: result && result.source !== 'none' ? target : source,
  }
}

export type Scene = ReturnType<typeof prepareScene>
