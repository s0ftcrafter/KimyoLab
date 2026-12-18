import { classify, solubility } from '../classify'
import { ionicFormula, ionsForFormula } from '../ions'
import { reaction } from '../products'
import { amphotericAnions, orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import type { RuleResult } from '../types'

export function neutralization(pair: Pair): RuleResult | null {
  const [base, other] = orderedPair(pair, (substance) => classify(substance) !== 'acid')
  const baseClass = classify(base)
  const otherClass = classify(other)
  const baseIons = ionsForFormula(base.formula)
  const otherIons = ionsForFormula(other.formula)
  if (!baseIons || !otherIons) return null

  const reactants = [base.formula, other.formula]
  if (otherClass === 'acid' && ['alkali', 'base-insoluble', 'base-amphoteric'].includes(baseClass)) {
    if (solubility(baseIons.cation, otherIons.anion) === 'decomposes') return null
    const salt = ionicFormula(baseIons.cation, otherIons.anion)
    return reaction(reactants, [salt, 'H2O'], 'neutralization', { aqueous: true, dissolves: baseClass !== 'alkali' })
  }

  const [hydroxide, alkali] = orderedPair(pair, (substance) => classify(substance) === 'base-amphoteric')
  if (classify(hydroxide) !== 'base-amphoteric' || classify(alkali) !== 'alkali') return null
  const amphoteric = ionsForFormula(hydroxide.formula)
  const alkaliIons = ionsForFormula(alkali.formula)
  const anion = amphoteric && amphotericAnions[amphoteric.cation]
  if (!anion || !alkaliIons) return null
  return reaction([hydroxide.formula, alkali.formula], [ionicFormula(alkaliIons.cation, anion), 'H2O'], 'exchange')
}
