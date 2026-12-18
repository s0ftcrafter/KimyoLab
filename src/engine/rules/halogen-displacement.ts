import { classify, solubility } from '../classify'
import { ionicFormula, ionFormula, ionsForFormula } from '../ions'
import { reaction } from '../products'
import { orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import { resolveSubstance } from '../substances'
import type { RuleResult } from '../types'

const activity = ['Cl', 'Br', 'I']
const solutionColors: Record<string, string> = { Br: '#e8a33d', I: '#8b4513' }

export function halogenDisplacement(pair: Pair): RuleResult | null {
  const [halogen, salt] = orderedPair(pair, (substance) => substance.kind === 'element')
  if (halogen.kind !== 'element' || classify(salt) !== 'salt') return null
  const rank = activity.indexOf(halogen.symbol)
  const saltIons = ionsForFormula(salt.formula)
  if (rank < 0 || !saltIons || solubility(saltIons.cation, saltIons.anion) !== 'soluble') return null

  const displaced = resolveSubstance(ionFormula(saltIons.anion))
  if (!displaced || displaced.kind !== 'element' || activity.indexOf(displaced.symbol) <= rank) return null
  const newSalt = ionicFormula(saltIons.cation, `${halogen.symbol}^-`)
  return {
    ...reaction([halogen.formula, salt.formula], [newSalt, displaced.formula], 'displacement', { aqueous: true }),
    solutionColor: solutionColors[displaced.symbol],
  }
}
