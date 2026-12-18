import activityData from '../data/rules/activity.json'
import type { Compound, SolubilityEntry } from '../types/chemistry'
import { ionFormula, ions, ionsForFormula, solubilityEntry } from './ions'
import { resolveSubstance } from './substances'
import type { Substance } from './substances'

type MetalClass = 'metal-active' | 'metal' | 'metal-noble' | 'metal-other'
export type SubstanceClass = Exclude<Compound['class'], 'base'> | MetalClass
  | 'nonmetal' | 'noble-gas' | 'base-insoluble' | 'base-amphoteric'
export type Medium = 'acid' | 'neutral' | 'base'

const waterActive = new Set(activityData.reactsWithWater)
const metalCategories = new Set([
  'alkali-metal', 'alkaline-earth-metal', 'transition-metal', 'post-transition-metal', 'lanthanide', 'actinide',
])

export function activityIndex(symbol: string): number {
  return activityData.series.indexOf(symbol)
}

export function isMoreActive(a: string, b: string): boolean {
  const first = activityIndex(a)
  const second = activityIndex(b)
  return first >= 0 && second >= 0 && first < second
}

export function classify(substance: Substance): SubstanceClass {
  if (substance.kind === 'compound') {
    if (substance.class !== 'base') return substance.class
    return substance.tags.includes('amphoteric') ? 'base-amphoteric' : 'base-insoluble'
  }
  const { category, symbol } = substance
  if (waterActive.has(symbol)) return 'metal-active'
  if (metalCategories.has(category)) {
    if (isMoreActive(symbol, 'H')) return 'metal'
    return isMoreActive('H', symbol) ? 'metal-noble' : 'metal-other'
  }
  if (category === 'noble-gas') return 'noble-gas'
  return ['nonmetal', 'halogen', 'metalloid'].includes(category) ? 'nonmetal' : 'other'
}

export function solubility(cation: string, anion: string): SolubilityEntry['solubility'] {
  return solubilityEntry(cation, anion).solubility
}

const basicAnions = new Set(['CO3^2-', 'S^2-', 'PO4^3-', 'SiO3^2-', 'CH3COO^-', 'HCO3^-', 'SO3^2-', 'F^-'])
const strongAcidAnions = new Set(['Cl^-', 'Br^-', 'I^-', 'NO3^-', 'SO4^2-'])
const strongBaseCations = new Set(['Li', 'Na', 'K', 'Rb', 'Cs', 'Ca', 'Sr', 'Ba'])

export function medium(components: readonly (Substance | string)[], amounts: readonly number[] = []): Medium {
  let equivalents = 0
  let acidicSalt = false
  let basicSalt = false
  for (const [index, component] of components.entries()) {
    const amount = amounts[index] ?? 1
    if (amount <= 0) continue
    const formula = typeof component === 'string' ? resolveSubstance(component)?.formula ?? component : component.formula
    const pair = ionsForFormula(formula)
    if (!pair) continue
    const { cation, anion } = pair
    if (cation === 'H^+') {
      if (solubility(cation, anion) !== 'insoluble') equivalents -= amount * Math.abs(ions[anion].charge)
    } else if (strongBaseCations.has(ionFormula(cation))) {
      if (anion === 'OH^-') equivalents += amount * ions[cation].charge
      else if (basicAnions.has(anion) && solubility(cation, anion) === 'soluble') basicSalt = true
    } else if (strongAcidAnions.has(anion) && solubility(cation, anion) === 'soluble') {
      acidicSalt = true
    }
  }
  if (equivalents < -1e-9) return 'acid'
  if (equivalents > 1e-9) return 'base'
  if (acidicSalt === basicSalt) return 'neutral'
  return acidicSalt ? 'acid' : 'base'
}
