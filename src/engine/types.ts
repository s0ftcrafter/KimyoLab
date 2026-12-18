import type { LocalizedText } from '../types/chemistry'

export type ReactionType =
  | 'combination' | 'decomposition' | 'displacement' | 'exchange' | 'neutralization' | 'combustion' | 'redox'

export type Effect =
  | { kind: 'precipitate'; color: string }
  | { kind: 'gas'; gas: string; intensity: 'low' | 'medium' | 'high'; color: string | null }
  | { kind: 'color'; to: string }
  | { kind: 'deposit'; color: string }
  | { kind: 'vigorous' | 'glow' | 'flame' | 'smoke' | 'heat' | 'dissolve' }

export type RuleId =
  | 'active-metal-water' | 'neutralization' | 'metal-acid' | 'metal-salt' | 'ion-exchange'
  | 'oxide-water' | 'oxide-reaction' | 'element-combination' | 'indicator'

export interface RuleResult {
  reactants: string[]
  products: string[]
  marks: Record<string, '↑' | '↓'>
  type: ReactionType | null
  description: LocalizedText
  aqueous?: boolean
  solutionColor?: string
  reversible?: boolean
}

export interface ReactionResult {
  equation: string | null
  reactants: string[]
  products: string[]
  coefficients: number[]
  type: ReactionType | null
  effects: Effect[]
  solutionColor: string | null
  description: LocalizedText
  source: 'curated' | 'rules' | 'none'
  ruleId?: RuleId
}
