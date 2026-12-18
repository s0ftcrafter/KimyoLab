import type { Effect, ReactionConditions, ReactionType } from '../engine/types'

export interface LocalizedText {
  ru: string
  uz: string
}

export interface Element {
  z: number
  symbol: string
  name: LocalizedText
  mass: number
  group: number | null
  period: number
  category:
    | 'alkali-metal'
    | 'alkaline-earth-metal'
    | 'transition-metal'
    | 'post-transition-metal'
    | 'metalloid'
    | 'nonmetal'
    | 'halogen'
    | 'noble-gas'
    | 'lanthanide'
    | 'actinide'
    | 'unknown'
  state: 'solid' | 'liquid' | 'gas' | 'unknown'
  color: string
  oxidationStates: number[]
  electronegativity: number | null
  formula: string
}

export interface Compound {
  id: string
  formula: string
  name: LocalizedText
  class:
    | 'acid'
    | 'base'
    | 'alkali'
    | 'salt'
    | 'oxide-basic'
    | 'oxide-acidic'
    | 'oxide-amphoteric'
    | 'oxide-neutral'
    | 'indicator'
    | 'water'
    | 'other'
  ions: { cation: string | null; anion: string | null }
  state: 'solid' | 'liquid' | 'gas' | 'solution'
  color: string
  tags: string[]
}

export interface Ion {
  name: LocalizedText
  charge: number
  kind: 'cation' | 'anion'
  color: string | null
}

export interface ActivitySeries {
  series: string[]
  reactsWithWater: string[]
  note: LocalizedText
}

export interface SolubilityEntry {
  solubility: 'soluble' | 'insoluble' | 'slightly' | 'decomposes' | 'none'
  precipitateColor: string | null
}

export interface GasInfo {
  name: LocalizedText
  color: string | null
  smell: boolean
  bubbles: 'low' | 'medium' | 'high'
  test: LocalizedText
}

export interface IndicatorInfo {
  acid: string
  neutral: string
  base: string
  transparentIn: ('acid' | 'neutral' | 'base')[]
}

export interface CuratedReaction extends Partial<ReactionConditions> {
  id: string
  reactants: string[]
  equation: string | null
  products: string[]
  coefficients: number[]
  type: ReactionType | null
  effects: Effect[]
  solutionColor: string | null
  description: LocalizedText
  verified: true
  exception?: true
  implicitWater?: true
}
