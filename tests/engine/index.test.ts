import { afterEach, describe, expect, it, vi } from 'vitest'
import compounds from '../../src/data/compounds.json'
import elements from '../../src/data/elements.json'
import type { CuratedReaction } from '../../src/types/chemistry'
import { isBalanced, react } from '../../src/engine'

const { curated } = vi.hoisted(() => ({ curated: [] as CuratedReaction[] }))
vi.mock('../../src/data/curated.json', () => ({ default: curated }))
afterEach(() => { curated.length = 0 })

function parseEquation(equation: string) {
  const subscripts = '₀₁₂₃₄₅₆₇₈₉'
  const [left, right] = equation.split(/ (?:—[^→⇌]+)?[→⇌] /).map((side) =>
    side.split(' + ').map((term) => {
      const match = /^(\d*)(.*?)[↑↓]?$/.exec(term)!
      return {
        coefficient: Number(match[1] || 1),
        formula: match[2].replace(/[₀-₉]/g, (digit) => String(subscripts.indexOf(digit))),
      }
    }),
  )
  return {
    reactants: left.map(({ formula }) => formula),
    products: right.map(({ formula }) => formula),
    coefficients: [...left, ...right].map(({ coefficient }) => coefficient),
  }
}

describe('react', () => {
  it('returns formulas, coefficients, type, localized descriptions and effects', () => {
    expect(react(['hcl', 'naoh'])).toEqual({
      equation: 'NaOH + HCl → NaCl + H₂O',
      reactants: ['NaOH', 'HCl'],
      products: ['NaCl', 'H2O'],
      coefficients: [1, 1, 1, 1],
      conditions: [],
      type: 'neutralization',
      effects: [{ kind: 'heat' }],
      solutionColor: null,
      description: { ru: expect.any(String), uz: expect.any(String) },
      source: 'rules',
      ruleId: 'neutralization',
    })
  })

  it('returns the standard bilingual no-reaction result', () => {
    expect(react(['Fe', 'h2o'])).toEqual({
      equation: null, reactants: ['Fe', 'H2O'], products: [], coefficients: [],
      type: null, effects: [], solutionColor: null, source: 'none', conditions: [],
      description: { ru: 'Реакция не идёт в стандартных условиях', uz: 'Standart sharoitda reaksiya bormaydi' },
    })
    expect(react(['Na', 'cuso4']).description.ru).toContain('Металл реагирует с водой')
    expect(react([]).source).toBe('none')
  })

  it.each([
    [['Fe', 'Cu'], 'Оба вещества — металлы.', 'Ikkala modda ham metall.'],
    [['He', 'Fe'], 'Инертный газ', 'Inert gaz'],
    [['Fe', 'Fe'], 'Добавьте второе вещество.', "Ikkinchi moddani qo'shing."],
    [['Fe'], 'Добавьте второе вещество.', "Ikkinchi moddani qo'shing."],
    [['Cu', 'hcl'], 'после водорода', 'vodoroddan keyin'],
    [['Cu', 'feso4'], 'Металл менее активен', 'kamroq faol'],
    [['nacl', 'kno3'], 'Все возможные продукты растворимы', 'barcha mahsulotlar eruvchan'],
    [['nacl', 'kcl'], 'Все возможные продукты растворимы', 'barcha mahsulotlar eruvchan'],
  ] as const)('explains why %j does not react', (ids, ru, uz) => {
    const result = react(ids)
    expect(result.source).toBe('none')
    expect(result.noReactionReason?.ru).toContain(ru)
    expect(result.noReactionReason?.uz).toContain(uz)
    expect(result.description).toEqual(result.noReactionReason)
    expect(react([...ids].reverse())).toEqual(result)
  })

  it('reserves activity-based explanations for non-oxidizing acids and other metals', () => {
    expect(react(['Au', 'hno3']).noReactionReason).toBeUndefined()
    expect(react(['Cu', 'cuso4']).noReactionReason).toBeUndefined()
  })

  it.each([['unknown'], ['hcl', 'naoh', 'unknown']])('rejects unknown IDs in %j', (...ids) => {
    expect(() => react(ids)).toThrow(new Error('Unknown substance: unknown'))
  })

  it('checks curated entries before rules with order-independent matching', () => {
    curated.push({
      id: 'fixture', reactants: ['hcl', 'naoh'], equation: 'HCl + NaOH → NaCl + H₂O',
      products: ['NaCl', 'H2O'], coefficients: [1, 1, 1, 1],
      type: 'neutralization', effects: [{ kind: 'heat' }], solutionColor: '#ffffff', verified: true,
      description: { ru: 'Ручная запись.', uz: "Qo'lda yozilgan." },
    })
    expect(react(['naoh', 'hcl'])).toEqual({
      equation: 'HCl + NaOH → NaCl + H₂O',
      reactants: ['HCl', 'NaOH'], products: ['NaCl', 'H2O'], coefficients: [1, 1, 1, 1],
      conditions: [],
      type: 'neutralization', effects: [{ kind: 'heat' }], solutionColor: '#ffffff',
      description: { ru: 'Ручная запись.', uz: "Qo'lda yozilgan." }, source: 'curated',
    })
    expect(react(['hcl', 'naoh', 'h2o']).source).toBe('rules')
    expect(react(['hcl', 'naoh', 'phenolphthalein'])).toMatchObject({
      equation: 'HCl + NaOH → NaCl + H₂O', solutionColor: null, source: 'curated',
      effects: [{ kind: 'heat' }],
    })
  })

  it('reads curated coefficients with explicit products and structured effects', () => {
    curated.push({
      id: 'fixture', reactants: ['hcl', 'Zn'], equation: 'Zn + 2HCl → ZnCl₂ + H₂↑',
      products: ['ZnCl2', 'H2'], coefficients: [1, 2, 1, 1], type: 'displacement', solutionColor: null, verified: true,
      effects: [{ kind: 'gas', gas: 'H2', intensity: 'high', color: null }],
      description: { ru: 'Водород.', uz: 'Vodorod.' },
    })
    expect(react(['Zn', 'hcl'])).toMatchObject({
      reactants: ['Zn', 'HCl'], products: ['ZnCl2', 'H2'], coefficients: [1, 2, 1, 1],
      effects: [{ kind: 'gas', gas: 'H2', intensity: 'high', color: null }], source: 'curated',
    })
  })

  it.each([
    ['naoh', 'hcl'], ['O', 'Mg'], ['fecl3', 'naoh'], ['cacl2', 'na2co3'],
    ['h2o', 'Na'], ['phenolphthalein', 'naoh'], ['Fe', 'h2o'],
  ])('is order-independent for %s and %s', (first, second) => {
    expect(react([first, second])).toEqual(react([second, first]))
  })

  it('tries every pair in addition order without using an unrelated component in the equation', () => {
    expect(react(['nacl', 'cuso4', 'agno3', 'naoh']).equation).toBe('AgNO₃ + NaCl → AgCl↓ + NaNO₃')
    expect(react(['nacl', 'kno3', 'naoh', 'hcl']).equation).toBe('NaOH + HCl → NaCl + H₂O')
    expect(react(['Na', 'hcl', 'h2o']).ruleId).toBe('metal-acid')
  })

  it('attaches effects for gases, precipitates, combustion and metal displacement', () => {
    expect(react(['K', 'h2o']).effects).toEqual([
      { kind: 'gas', gas: 'H2', intensity: 'high', color: null },
      { kind: 'heat' }, { kind: 'vigorous' }, { kind: 'glow' }, { kind: 'flame' },
    ])
    expect(react(['Ca', 'h2o']).effects).toEqual([
      { kind: 'gas', gas: 'H2', intensity: 'high', color: null }, { kind: 'heat' },
    ])
    expect(react(['Zn', 'hcl']).effects).toContainEqual({ kind: 'dissolve' })
    expect(react(['C', 'O']).effects).toEqual([
      { kind: 'gas', gas: 'CO2', intensity: 'high', color: null },
      { kind: 'smoke' }, { kind: 'glow' },
    ])
    expect(react(['cuso4', 'naoh']).effects).toEqual([{ kind: 'precipitate', color: '#4fa3d9' }])
    expect(react(['alcl3', 'na2co3']).effects).toEqual([
      { kind: 'precipitate', color: '#ffffff' }, { kind: 'gas', gas: 'CO2', intensity: 'high', color: null },
    ])
    expect(react(['Fe', 'cuso4']).effects).toEqual([
      { kind: 'color', to: '#b5e3b5' }, { kind: 'dissolve' }, { kind: 'deposit', color: '#b87333' },
    ])
    expect(react(['Cu', 'agno3']).effects).toEqual([
      { kind: 'color', to: '#3fa7e0' }, { kind: 'dissolve' }, { kind: 'deposit', color: '#c0c0c0' },
    ])
    expect(react(['Na', 'Cl']).effects).toEqual([])
  })

  it('returns a balanced formatted equation for every reacting pair in the catalog sweep', () => {
    const ids = [
      ...compounds.map(({ id }) => id),
      ...elements.map(({ symbol }) => symbol),
    ]
    let matches = 0
    for (const [first, id] of ids.entries()) {
      for (const other of ids.slice(first)) {
        const result = react([id, other])
        if (!result.equation) continue
        const { reactants, products, coefficients } = parseEquation(result.equation)
        expect(isBalanced(reactants, products, coefficients), `${id} + ${other}: ${result.equation}`).toBe(true)
        expect({ reactants, products, coefficients }).toEqual({
          reactants: result.reactants, products: result.products, coefficients: result.coefficients,
        })
        matches++
      }
    }
    expect(matches).toBeGreaterThan(100)
  })
})
