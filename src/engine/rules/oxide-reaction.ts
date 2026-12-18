import { classify, solubility } from '../classify'
import { ionicFormula, ions, ionsForFormula } from '../ions'
import { reaction } from '../products'
import { acidicOxideAnions, amphotericAnions, orderedPair, oxideCation } from '../reagents'
import type { Pair } from '../reagents'
import type { RuleResult } from '../types'

export function oxideReaction(pair: Pair): RuleResult | null {
  const [oxide, other] = orderedPair(pair, (substance) => {
    const kind = classify(substance)
    return kind === 'oxide-basic' || kind === 'oxide-amphoteric'
  })
  const oxideClass = classify(oxide)
  const otherClass = classify(other)
  const cation = oxideClass === 'oxide-basic' || oxideClass === 'oxide-amphoteric' ? oxideCation(oxide.formula) : null
  const reactants = [oxide.formula, other.formula]

  if (cation && ions[cation]) {
    const otherIons = ionsForFormula(other.formula)
    if (otherClass === 'acid' && otherIons && solubility(cation, otherIons.anion) !== 'decomposes') {
      return reaction(reactants, [ionicFormula(cation, otherIons.anion), 'H2O'], 'exchange', {
        aqueous: true, dissolves: true,
      })
    }
    const amphoteric = amphotericAnions[cation]
    if (oxideClass === 'oxide-amphoteric' && amphoteric && otherClass === 'alkali' && otherIons) {
      return reaction(reactants, [ionicFormula(otherIons.cation, amphoteric), 'H2O'], 'exchange')
    }
    const anion = acidicOxideAnions[other.formula]
    if (oxideClass === 'oxide-basic' && anion && solubility(cation, anion) !== 'decomposes') {
      return reaction(reactants, [ionicFormula(cation, anion)], 'combination')
    }
  }

  const [acidic, alkali] = orderedPair(pair, (substance) => classify(substance) === 'oxide-acidic')
  const anion = acidicOxideAnions[acidic.formula]
  const alkaliIons = ionsForFormula(alkali.formula)
  if (!anion || !alkaliIons || classify(alkali) !== 'alkali') return null
  return reaction(
    [acidic.formula, alkali.formula], [ionicFormula(alkaliIons.cation, anion), 'H2O'], 'exchange', { aqueous: true },
  )
}
