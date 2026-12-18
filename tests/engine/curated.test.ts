import { expect, it } from 'vitest'
import catalog from '../../src/data/curated.json'
import {
  balance, classify, formatEquation, isBalanced, react, reactByRules, resolveSubstance,
} from '../../src/engine'
import type { CuratedReaction } from '../../src/types/chemistry'

const curated = catalog as CuratedReaction[]
const hex = /^#[0-9a-f]{6}$/i
const types = [
  'combination', 'decomposition', 'displacement', 'exchange', 'neutralization', 'combustion', 'redox', 'indicator',
]
const simpleEffects = ['vigorous', 'glow', 'flame', 'smoke', 'heat', 'dissolve']
const exceptions = [
  'al-h2so4-conc', 'al-hno3-conc', 'al-naoh-h2o', 'cu-h2so4-conc', 'cu-hno3', 'cu-hno3-conc',
  'fe-h2so4-conc', 'fe-hno3-conc', 'h2o2-mno2', 'k2cr2o7-hcl', 'kmno4-hcl', 'mg-hno3',
  'zn-h2so4-conc', 'zn-hno3', 'zn-naoh-h2o',
]

function readSide(side: string) {
  const subscripts = '₀₁₂₃₄₅₆₇₈₉'
  return side.split(' + ').map((term) => {
    const [, coefficient, formula, mark] = /^(\d*)(.*?)([↑↓]?)$/.exec(term)!
    return {
      coefficient: Number(coefficient || 1),
      formula: formula.replace(/[₀-₉]/g, (digit) => String(subscripts.indexOf(digit))),
      mark,
    }
  })
}

it('contains 40 distinct verified reactions with unique input sets', () => {
  expect(curated).toHaveLength(40)
  expect(new Set(curated.map(({ id }) => id)).size).toBe(40)
  const keys = curated.flatMap(({ reactants, implicitWater }) =>
    (implicitWater ? [reactants, reactants.filter((id) => id !== 'h2o')] : [reactants])
      .map((ids) => JSON.stringify([...ids].sort())),
  )
  expect(new Set(keys).size).toBe(keys.length)
})

it.each(curated)('$id has valid catalog fields and a canonical balanced equation', (entry) => {
  expect(entry.id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)+$/)
  expect(entry.verified).toBe(true)
  expect(entry.description.ru).toMatch(/[А-Яа-яЁё]/)
  expect(entry.description.uz).toMatch(/^[\x20-\x7e]+$/)
  expect(Array.isArray(entry.effects)).toBe(true)
  const substances = entry.reactants.map((id) => {
    const substance = resolveSubstance(id)
    expect(substance, id).not.toBeNull()
    return substance!
  })
  expect(substances.length).toBeGreaterThanOrEqual(2)
  if ('exception' in entry) expect(entry.exception).toBe(true)
  if ('implicitWater' in entry) {
    expect(entry.implicitWater).toBe(true)
    expect(entry.reactants.filter((id) => id === 'h2o')).toHaveLength(1)
  }
  if (entry.solutionColor !== null) expect(entry.solutionColor).toMatch(hex)
  expect(entry.effects.filter(({ kind }) => kind === 'color')).toEqual(
    entry.solutionColor === null ? [] : [{ kind: 'color', to: entry.solutionColor }],
  )
  for (const effect of entry.effects) {
    switch (effect.kind) {
      case 'gas':
        expect(entry.products).toContain(effect.gas)
        expect(['low', 'medium', 'high']).toContain(effect.intensity)
        if (effect.color !== null) expect(effect.color).toMatch(hex)
        break
      case 'precipitate':
      case 'deposit':
        expect(effect.color).toMatch(hex)
        break
      case 'color':
        expect(effect.to).toMatch(hex)
        break
      default:
        expect(simpleEffects).toContain(effect.kind)
    }
  }

  if (entry.equation === null) {
    expect(entry.coefficients).toEqual([])
    expect(entry.products).toEqual([])
    expect([null, 'indicator']).toContain(entry.type)
    if (entry.type === null) expect(entry.effects).toEqual([])
    return
  }

  expect(types.filter((type) => type !== 'indicator')).toContain(entry.type)
  const [left, right] = entry.equation.split(' → ').map(readSide)
  const reactants = left.map(({ formula }) => formula)
  const products = right.map(({ formula }) => formula)
  const allowedReactants = substances.filter((substance) => classify(substance) !== 'indicator'
    && !(entry.id === 'h2o2-mno2' && substance.id === 'mno2'))
  expect([...reactants].sort()).toEqual(allowedReactants.map(({ formula }) => formula).sort())
  expect(products).toEqual(entry.products)
  expect([...left, ...right].map(({ coefficient }) => coefficient)).toEqual(entry.coefficients)
  expect(isBalanced(reactants, entry.products, entry.coefficients)).toBe(true)
  expect(balance(reactants, entry.products)).toEqual(entry.coefficients)

  const marks: Record<string, '↑' | '↓'> = {}
  for (const { formula, mark } of right) {
    if (mark === '↑' || mark === '↓') marks[formula] = mark
  }
  expect(right.filter(({ mark }) => mark === '↑').map(({ formula }) => formula).sort()).toEqual(
    entry.effects.flatMap((effect) => effect.kind === 'gas' ? [effect.gas] : []).sort(),
  )
  expect(right.filter(({ mark }) => mark === '↓')).toHaveLength(
    entry.effects.filter(({ kind }) => kind === 'precipitate').length,
  )
  expect(entry.equation).toBe(formatEquation(reactants, entry.products, entry.coefficients, marks))
})

it.each(curated)('$id matches the curated result regardless of input order', (entry) => {
  const result = react(entry.reactants)
  const conditions = entry.conditions ?? []
  expect(result).toMatchObject({
    conditions, products: entry.products, coefficients: entry.coefficients,
    type: entry.type, effects: entry.effects, solutionColor: entry.solutionColor,
    source: 'curated',
  })
  const unannotated = result.equation?.replace(/—[^→⇌]+(?=[→⇌])/, '') ?? null
  expect(unannotated).toBe(entry.equation)
  for (const language of ['ru', 'uz'] as const) expect(result.description[language]).toContain(entry.description[language])
  if (conditions.length) expect(result.equation).toMatch(/ —[^→⇌]+[→⇌] /)
  if (entry.catalyst) expect(result.catalyst).toBe(entry.catalyst)
  expect(react([...entry.reactants].reverse())).toEqual(result)
  if (entry.implicitWater) {
    const withoutWater = entry.reactants.filter((id) => id !== 'h2o')
    expect(react(withoutWater)).toEqual(result)
    expect(react(withoutWater.reverse())).toEqual(result)
    expect(react([...entry.reactants, 'h2o']).source).not.toBe('curated')
  }
})

it.each(curated.filter(({ exception }) => !exception))('$id agrees with any rule result', (entry) => {
  const rules = reactByRules(entry.reactants)
  if (rules) {
    expect(rules.equation?.replace(/—[^→⇌]+(?=[→⇌])/, '') ?? null).toBe(entry.equation)
    if (entry.reactants.every((id) => resolveSubstance(id)?.kind === 'element')) expect(react(entry.reactants).equation).toBe(rules.equation)
  }
})

it('formats the conditions for heated iron and sulfur and for catalytic peroxide decomposition', () => {
  expect(react(['Fe', 'S'])).toMatchObject({
    equation: 'Fe + S —t°→ FeS', conditions: ['heat'], source: 'curated',
  })
  expect(react(['h2o2', 'mno2'])).toMatchObject({
    equation: '2H₂O₂ —MnO₂→ 2H₂O + O₂↑', conditions: ['catalyst'], catalyst: 'MnO2',
  })
})

it('lists every intentional exception to the rules', () => {
  expect(curated.filter(({ exception }) => exception).map(({ id }) => id).sort()).toEqual(exceptions)
})

it.each(exceptions)('%s has a different rule result or no rule result', (id) => {
  const entry = curated.find((reaction) => reaction.id === id)!
  const rules = reactByRules(entry.reactants)
  if (rules) expect(rules.equation).not.toBe(entry.equation)
})
