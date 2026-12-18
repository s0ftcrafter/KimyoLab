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

function colorChannels(color: string | null) {
  const rgb = color && color.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1]
  if (!rgb) return [255, 255, 255]
  const hex = rgb.length === 3 ? [...rgb].map((digit) => digit.repeat(2)).join('') : rgb
  const value = Number.parseInt(hex, 16)
  return [value >> 16, (value >> 8) & 255, value & 255]
}

function liquidColor(channels: readonly number[]) {
  return channels.every((channel) => channel >= 224) ? DEFAULT_LIQUID : `rgba(${channels.join(',')},0.85)`
}

function averageColor(colors: readonly { color: string }[]) {
  const channels = [0, 0, 0]
  for (const { color } of colors) {
    const [red, green, blue] = colorChannels(color)
    channels[0] += red
    channels[1] += green
    channels[2] += blue
  }
  return liquidColor(channels.map((channel) => Math.round(channel / colors.length)))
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
  const hasWater = contents.some(({ id }) => id === 'h2o')
  const positions = solids.map((substance, index) => ({
    id: substance.id, color: substance.color, metal: metal(substance),
    x: CENTER + (index - (solids.length - 1) / 2) * 67,
    y: BOTTOM - 12, reacts: substance === anchor,
    floating: hasWater && ['Li', 'Na', 'K'].includes(substance.id),
  }))
  const reaction = result && result.source !== 'none'
  const targetColor = !reaction && dissolved.length > 1 ? averageColor(dissolved)
    : liquidColor(colorChannels(reaction ? result.solutionColor : dissolved[0]?.color ?? null))
  const level = liquidLevel(aqueous ? contents.length : 0)

  return {
    effects, kinds, solids: positions, level, targetColor,
    surface: liquidSurface(level), gasOrigin: positions.find(({ reacts }) => reacts),
    flameColor: flameColor(result), smokeColor: smokeColor(result),
  }
}

export type Scene = ReturnType<typeof prepareScene>
