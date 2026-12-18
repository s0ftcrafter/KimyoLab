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
  id: string
  formula: string
  name: LocalizedText
  charge: number
}

export interface SolubilityEntry {
  cation: string
  anion: string
  solubility: 'soluble' | 'slightly-soluble' | 'insoluble' | 'unknown'
}

export interface GasInfo {
  formula: string
  name: LocalizedText
  color: string
}

export interface IndicatorInfo {
  acidColor: string
  neutralColor: string
  baseColor: string
}

export interface CuratedReaction {
  id: string
  reactants: string[]
  products: string[]
}
