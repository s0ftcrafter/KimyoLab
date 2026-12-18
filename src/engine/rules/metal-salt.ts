import { classify, isMoreActive, solubility } from '../classify'
import { ionicFormula, ionFormula, ionsForFormula } from '../ions'
import { reaction } from '../products'
import { lowestMetalIon, orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import { resolveSubstance } from '../substances'
import type { RuleResult } from '../types'

export function metalSaltReagents(pair: Pair) {
  const [metal, salt] = orderedPair(pair, (substance) => substance.kind === 'element')
  const kind = classify(metal)
  if (metal.kind !== 'element' || (kind !== 'metal' && kind !== 'metal-noble') || classify(salt) !== 'salt') return null
  const saltIons = ionsForFormula(salt.formula)
  if (!saltIons || solubility(saltIons.cation, saltIons.anion) !== 'soluble') return null
  const displaced = resolveSubstance(ionFormula(saltIons.cation))
  if (!displaced || displaced.kind !== 'element' || !classify(displaced).startsWith('metal')) return null
  return { metal, salt, saltIons, displaced }
}

export function metalSalt(pair: Pair): RuleResult | null {
  const reagents = metalSaltReagents(pair)
  if (!reagents) return null
  const { metal, salt, saltIons, displaced } = reagents
  if (!isMoreActive(metal.symbol, displaced.symbol)) return null
  const cation = metal.symbol === 'Cu' ? 'Cu^2+' : lowestMetalIon(metal)
  if (solubility(cation, saltIons.anion) !== 'soluble') return null
  const newSalt = ionicFormula(cation, saltIons.anion)
  return reaction([metal.formula, salt.formula], [newSalt, displaced.formula], 'displacement', { aqueous: true })
}
