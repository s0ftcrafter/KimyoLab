import curatedData from '../data/curated.json'
import type { CuratedReaction } from '../types/chemistry'
import { balance, formatEquation } from './balance'
import { classify } from './classify'
import { describeConditions } from './conditions'
import { effectsFor } from './effects'
import { explainNoReaction, genericNoReaction } from './no-reaction'
import type { Pair } from './reagents'
import { activeMetalWater } from './rules/active-metal-water'
import { elementCombination } from './rules/element-combination'
import { halogenDisplacement } from './rules/halogen-displacement'
import { indicator } from './rules/indicator'
import { ionExchange } from './rules/ion-exchange'
import { metalAcid } from './rules/metal-acid'
import { metalSalt } from './rules/metal-salt'
import { neutralization } from './rules/neutralization'
import { oxideReaction } from './rules/oxide-reaction'
import { oxideWater } from './rules/oxide-water'
import { resolveSubstance } from './substances'
import type { Substance } from './substances'
import type { ReactionResult, RuleId, RuleResult } from './types'

export { balance, formatEquation, isBalanced } from './balance'
export { activityIndex, classify, isMoreActive, medium, solubility } from './classify'
export { effectsFor } from './effects'
export { formatFormula, parseFormula, parseIon } from './parse'
export { resolveSubstance } from './substances'
export type { Substance } from './substances'
export type { Effect, ReactionCondition, ReactionResult, ReactionType, RuleId, RuleResult } from './types'

const rules: readonly [RuleId, (pair: Pair) => RuleResult | null][] = [
  ['active-metal-water', activeMetalWater],
  ['neutralization', neutralization],
  ['metal-acid', metalAcid],
  ['metal-salt', metalSalt],
  ['halogen-displacement', halogenDisplacement],
  ['ion-exchange', ionExchange],
  ['oxide-water', oxideWater],
  ['oxide-reaction', oxideReaction],
  ['element-combination', elementCombination],
]

const curated = curatedData as CuratedReaction[]
const subscript = '₀₁₂₃₄₅₆₇₈₉'
const reactionKey = (ids: readonly string[]) => JSON.stringify([...ids].sort())

function curatedMatch(substances: readonly Substance[]): { result: ReactionResult; marks: RuleResult['marks'] } | null {
  const key = reactionKey(substances.map(({ id }) => id))
  const entry = curated.find(({ reactants }) => reactionKey(reactants) === key)
    ?? curated.find(({ reactants, implicitWater }) =>
      implicitWater && reactionKey(reactants.filter((id) => id !== 'h2o')) === key,
    )
  if (!entry) return null
  const [left, right] = entry.equation?.split(/ [→⇌] /) ?? []
  const reactants = left ? left.split(' + ').map((term) =>
    term.replace(/^\d+|[↑↓]$/g, '').replace(/[₀-₉]/g, (digit) => String(subscript.indexOf(digit))),
  ) : substances.map(({ formula }) => formula).sort()
  const marks: RuleResult['marks'] = {}
  for (const [index, term] of (right?.split(' + ') ?? []).entries()) {
    const mark = term.at(-1)
    if (mark === '↑' || mark === '↓') marks[entry.products[index]] = mark
  }
  const conditions = entry.conditions ?? []
  const details = { conditions, catalyst: entry.catalyst }
  const result: ReactionResult = {
    equation: entry.equation && conditions.length
      ? formatEquation(reactants, entry.products, entry.coefficients, marks, {
        ...details, reversible: entry.equation.includes(' ⇌ '),
      })
      : entry.equation,
    reactants, conditions, ...(entry.catalyst && { catalyst: entry.catalyst }),
    products: [...entry.products],
    coefficients: [...entry.coefficients],
    type: entry.type,
    effects: entry.effects.map((effect) => ({ ...effect })),
    solutionColor: entry.solutionColor,
    description: describeConditions(entry.description, details),
    source: 'curated',
  }
  return { result, marks }
}

function matchReaction(substances: Substance[]) {
  for (let first = 0; first < substances.length; first++) {
    for (let second = first + 1; second < substances.length; second++) {
      const pair: Pair = [substances[first], substances[second]]
      for (const [ruleId, rule] of rules) {
        const result = rule(pair)
        if (!result) continue
        const coefficients = balance(result.reactants, result.products)
        if (coefficients) return { ruleId, result, coefficients }
        if (import.meta.env.DEV) throw new Error(`Cannot balance ${ruleId} for ${pair.map(({ id }) => id).join(', ')}`)
      }
    }
  }
  return null
}

function mixtureAfter(
  substances: Substance[],
  result: Pick<RuleResult, 'reactants' | 'products' | 'marks'>,
  coefficients: number[],
) {
  const amounts = new Map<string, number>()
  for (const { formula } of substances) amounts.set(formula, (amounts.get(formula) ?? 0) + 1)
  const extent = Math.min(...result.reactants.map((formula, index) =>
    (amounts.get(formula) ?? Infinity) / coefficients[index],
  ))
  for (const [index, formula] of result.reactants.entries()) {
    const amount = amounts.get(formula)
    if (amount !== undefined) amounts.set(formula, Math.max(0, amount - extent * coefficients[index]))
  }
  for (const [index, formula] of result.products.entries()) {
    if (!result.marks[formula]) {
      amounts.set(formula, (amounts.get(formula) ?? 0) + extent * coefficients[result.reactants.length + index])
    }
  }
  return { formulas: [...amounts.keys()], amounts: [...amounts.values()] }
}

function rulesResult(result: RuleResult, ruleId: RuleId, coefficients: number[]): ReactionResult {
  const { reactants, products, marks, type, conditions = [], catalyst, reversible } = result
  const effects = effectsFor(result, { ruleId })
  const details = { conditions, catalyst }
  const equation = coefficients.length ? formatEquation(reactants, products, coefficients, marks, { ...details, reversible }) : null
  return {
    equation, reactants, products, coefficients, type, effects,
    conditions, ...(catalyst && { catalyst }),
    description: describeConditions(result.description, details, result.conditionDescription),
    solutionColor: effects.find((effect) => effect.kind === 'color')?.to ?? null,
    source: 'rules', ruleId,
  }
}

function reactFromRules(substances: Substance[], reagents: Substance[]): ReactionResult | null {
  const matched = matchReaction(reagents)
  const dye = substances.length > reagents.length
    ? indicator(substances, matched ? mixtureAfter(reagents, matched.result, matched.coefficients) : undefined)
    : null

  if (matched) {
    const { result, ruleId, coefficients } = matched
    if (dye) {
      result.solutionColor = dye.solutionColor
      result.description = {
        ru: `${result.description.ru} ${dye.description.ru}`,
        uz: `${result.description.uz} ${dye.description.uz}`,
      }
    }
    return rulesResult(result, ruleId, coefficients)
  }
  return dye ? rulesResult(dye, 'indicator', []) : null
}

function requireSubstance(id: string): Substance {
  const substance = resolveSubstance(id)
  if (!substance) throw new Error(`Unknown substance: ${id}`)
  return substance
}

const isReagent = (substance: Substance) => classify(substance) !== 'indicator'

export function reactByRules(ids: readonly string[]): ReactionResult | null {
  const substances = ids.map(requireSubstance)
  return reactFromRules(substances, substances.filter(isReagent))
}

export function react(ids: readonly string[]): ReactionResult {
  const substances = ids.map(requireSubstance)
  const exact = curatedMatch(substances)
  if (exact) return exact.result
  const reagents = substances.filter(isReagent)
  const curatedReagents = substances.length > reagents.length ? curatedMatch(reagents) : null
  if (curatedReagents) {
    const { result, marks } = curatedReagents
    const solution = result.equation ? mixtureAfter(reagents, { ...result, marks }, result.coefficients) : undefined
    const dye = indicator(substances, solution)
    if (dye) {
      const effects = [...result.effects.filter(({ kind }) => kind !== 'color'), ...effectsFor(dye, { ruleId: 'indicator' })]
      return {
        ...result, effects, solutionColor: dye.solutionColor ?? null,
        description: {
          ru: `${result.description.ru} ${dye.description.ru}`,
          uz: `${result.description.uz} ${dye.description.uz}`,
        },
      }
    }
  }
  const inferred = reactFromRules(substances, reagents)
  if (inferred) return inferred

  const noReactionReason = explainNoReaction(reagents)
  return {
    equation: null, reactants: reagents.map(({ formula }) => formula).sort(), products: [], coefficients: [],
    type: null, effects: [], solutionColor: null, source: 'none', conditions: [],
    ...(noReactionReason && { noReactionReason }),
    description: noReactionReason ?? genericNoReaction,
  }
}
