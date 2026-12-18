import { classify } from '../classify'
import { ionicFormula } from '../ions'
import { reaction } from '../products'
import { acidicOxideAnions, orderedPair, oxideCation } from '../reagents'
import type { Pair } from '../reagents'
import type { RuleResult } from '../types'

const basicHydration = new Set(['Na2O', 'K2O', 'CaO', 'BaO', 'Li2O'])
const acidicHydration = new Set(['CO2', 'SO2', 'SO3', 'P2O5'])

export function oxideWater(pair: Pair): RuleResult | null {
  const [oxide, water] = orderedPair(pair, (substance) => classify(substance) !== 'water')
  if (classify(water) !== 'water') return null
  const reactants = [oxide.formula, water.formula]
  if (basicHydration.has(oxide.formula)) {
    const cation = oxideCation(oxide.formula)
    if (cation) return reaction(reactants, [ionicFormula(cation, 'OH^-')], 'combination', { aqueous: true })
  }
  if (acidicHydration.has(oxide.formula)) {
    const product = ionicFormula('H^+', acidicOxideAnions[oxide.formula])
    return reaction(reactants, [product], 'combination', { aqueous: true, reversible: oxide.formula === 'CO2' })
  }
  return null
}
