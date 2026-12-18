import { solubility } from './classify'
import { ions, ionsForFormula } from './ions'
import { gases, precipitateColor } from './products'
import { substanceByFormula } from './substances'
import type { Effect, RuleId, RuleResult } from './types'

export interface EffectContext {
  ruleId: RuleId
}

function dissolvedColor(result: RuleResult): string | null {
  if (!result.aqueous) return null
  for (const formula of result.products) {
    if (result.marks[formula]) continue
    const pair = ionsForFormula(formula)
    if (pair && solubility(pair.cation, pair.anion) === 'soluble') {
      const color = ions[pair.cation].color ?? ions[pair.anion].color
      if (color) return color
    }
  }
  return null
}

export function effectsFor(result: RuleResult, { ruleId }: EffectContext): Effect[] {
  const effects: Effect[] = []
  for (const formula of result.products) {
    if (result.marks[formula] === '↓') effects.push({ kind: 'precipitate', color: precipitateColor(formula) })
    if (result.marks[formula] === '↑') {
      const gas = gases[formula]
      effects.push({ kind: 'gas', gas: formula, intensity: gas.bubbles, color: gas.color })
    }
  }

  const color = result.solutionColor ?? dissolvedColor(result)
  if (color !== null) effects.push({ kind: 'color', to: color })
  if (ruleId === 'active-metal-water') {
    effects.push({ kind: 'heat' })
    const metal = result.reactants[0]
    if (['Li', 'Na', 'K'].includes(metal)) effects.push({ kind: 'vigorous' }, { kind: 'glow' })
    if (metal === 'K') effects.push({ kind: 'flame' })
  }
  if (result.type === 'combustion') effects.push({ kind: 'smoke' }, { kind: 'glow' })
  if (result.type === 'neutralization') effects.push({ kind: 'heat' })
  if (ruleId === 'metal-acid' || ruleId === 'metal-salt') effects.push({ kind: 'dissolve' })
  if (ruleId === 'metal-salt') {
    const metal = substanceByFormula(result.products[1])
    if (metal?.kind === 'element') effects.push({ kind: 'deposit', color: metal.color })
  }
  return effects
}
