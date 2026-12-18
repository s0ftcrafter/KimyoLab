import { classify, solubility } from '../../../engine/classify'
import type { Substance } from '../../../engine/substances'
import type { ReactionResult } from '../../../engine/types'
import { flameColor, smokeColor } from './palette'

export const FLASK_WIDTH = 400
export const FLASK_HEIGHT = 480
export const NECK = 52
export const CONE_TOP = 172
export const BOTTOM = 452
export const CENTER = FLASK_WIDTH / 2
export const GLASS_PATH = 'M155 52 H245 V172 L370 428 A24 24 0 0 1 346 452 H54 A24 24 0 0 1 30 428 L155 172 Z'
export const DEFAULT_LIQUID = 'rgba(200,230,255,0.35)'

export function liquidLevel(count: number) {
  if (count <= 0) return 0
  if (count === 1) return 0.35
  if (count === 2) return 0.55
  return 0.7
}

export function liquidSurface(level: number) {
  return BOTTOM - (BOTTOM - CONE_TOP) * level
}

export function liquidHalfWidth(y: number) {
  return 45 + 125 * Math.min(1, Math.max(0, (y - CONE_TOP) / (428 - CONE_TOP)))
}

export function liquidColor(solutionColor: string | null | undefined, dissolved: readonly { color: string }[]) {
  return solutionColor ?? dissolved.at(-1)?.color ?? DEFAULT_LIQUID
}

function averageColor(colors: readonly { color: string }[]) {
  const channels = [0, 0, 0]
  for (const { color } of colors) {
    const rgb = Number.parseInt(color.slice(1), 16)
    channels[0] += rgb >> 16
    channels[1] += (rgb >> 8) & 255
    channels[2] += rgb & 255
  }
  return `rgb(${channels.map((channel) => Math.round(channel / colors.length)).join(',')})`
}

export function prepareScene(contents: readonly Substance[], result: ReactionResult | null) {
  const effects = result?.effects ?? []
  const kinds = new Set(effects.map(({ kind }) => kind))
  const aqueous = contents.some(({ state }) => state === 'solution' || state === 'liquid')
  const dissolved = contents.filter((substance) => {
    if (substance.state === 'liquid' || substance.state === 'solution') return true
    if (!aqueous || substance.kind !== 'compound' || substance.class !== 'salt') return false
    const { cation, anion } = substance.ions
    return Boolean(cation && anion && solubility(cation, anion) === 'soluble')
  })
  const solids = contents.filter((substance) => substance.state === 'solid' && !dissolved.includes(substance))
  const reactants = new Set(result?.reactants)
  const metal = (substance: Substance) => classify(substance).startsWith('metal')
  const targets = solids.filter(({ formula }) => reactants.has(formula))
  const anchor = targets.find(metal) ?? targets[0]
  const positions = solids.map((substance, index) => ({
    id: substance.id, color: substance.color, metal: metal(substance),
    x: CENTER + (index - (solids.length - 1) / 2) * 67,
    y: BOTTOM - 12, reacts: substance === anchor,
  }))
  const solution = liquidColor(result?.solutionColor, dissolved)
  const targetColor = result?.source === 'none' && result.solutionColor === null && dissolved.length > 1
    ? averageColor(dissolved) : solution
  const level = liquidLevel(contents.length)

  return {
    effects, kinds, solids: positions, level, targetColor,
    surface: liquidSurface(level), gasOrigin: positions.find(({ reacts }) => reacts),
    flameColor: flameColor(result), smokeColor: smokeColor(result),
  }
}

export type Scene = ReturnType<typeof prepareScene>
