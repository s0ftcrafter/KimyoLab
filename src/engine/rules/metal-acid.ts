import { classify, isMoreActive } from '../classify'
import { ionicFormula, ionsForFormula } from '../ions'
import { reaction } from '../products'
import { lowestMetalIon, orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import type { Substance } from '../substances'
import type { RuleResult } from '../types'

const nonOxidizing = new Set(['HCl', 'HBr', 'HI', 'H2SO4', 'H3PO4', 'CH3COOH'])
const leadFilmAcids = new Set(['HCl', 'H2SO4'])

export function isNonOxidizingAcid(acid: Substance): boolean {
  return classify(acid) === 'acid' && acid.kind === 'compound'
    && !acid.tags.includes('concentrated') && nonOxidizing.has(acid.formula)
}

export function metalAcid(pair: Pair): RuleResult | null {
  const [metal, acid] = orderedPair(pair, (substance) => substance.kind === 'element')
  if (metal.kind !== 'element' || !isMoreActive(metal.symbol, 'H')) return null
  if (!isNonOxidizingAcid(acid)
    || (metal.symbol === 'Pb' && leadFilmAcids.has(acid.formula))) return null
  const acidIons = ionsForFormula(acid.formula)
  if (!acidIons) return null
  const salt = ionicFormula(lowestMetalIon(metal), acidIons.anion)
  return reaction([metal.formula, acid.formula], [salt, 'H2'], 'displacement', { aqueous: true })
}
