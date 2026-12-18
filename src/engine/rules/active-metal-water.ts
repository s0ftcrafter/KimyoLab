import { classify } from '../classify'
import { ionicFormula } from '../ions'
import { reaction } from '../products'
import { lowestMetalIon, orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import type { RuleResult } from '../types'

export function activeMetalWater(pair: Pair): RuleResult | null {
  const [metal, water] = orderedPair(pair, (substance) => classify(substance) === 'metal-active')
  if (metal.kind !== 'element' || classify(metal) !== 'metal-active' || classify(water) !== 'water') return null
  return reaction(
    [metal.formula, water.formula], [ionicFormula(lowestMetalIon(metal), 'OH^-'), 'H2'], 'displacement',
    { aqueous: true },
  )
}
