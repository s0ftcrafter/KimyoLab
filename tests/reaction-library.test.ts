import { expect, test } from 'vitest'
import curated from '../src/data/curated.json'
import { react } from '../src/engine'
import ru from '../src/i18n/ru.json'
import uz from '../src/i18n/uz.json'
import { compounds, elements } from '../src/lab/catalog'
import { reactionGroups, reactionLibrary } from '../src/lab/reactionLibrary'
import { MAX_FLASK_SUBSTANCES } from '../src/store/useLabStore'

const ruleEquations = new Map([
  ['h-cl', 'H₂ + Cl₂ —hν→ 2HCl'],
  ['n-h', 'N₂ + 3H₂ —Fe, t°, p⇌ 2NH₃'],
  ['s-o', 'S + O₂ —t°→ SO₂↑'],
  ['si-o', 'Si + O₂ —t°→ SiO₂'],
  ['h-o', '2H₂ + O₂ —t°→ 2H₂O'],
  ['h2so4-naoh', '2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O'],
  ['hno3-koh', 'KOH + HNO₃ → KNO₃ + H₂O'],
  ['hcl-caoh2', 'Ca(OH)₂ + 2HCl → CaCl₂ + 2H₂O'],
  ['h2so4-koh', '2KOH + H₂SO₄ → K₂SO₄ + 2H₂O'],
  ['hcl-cuoh2', 'Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O'],
  ['zn-cuso4', 'Zn + CuSO₄ → ZnSO₄ + Cu'],
  ['cu-agno3', 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag'],
  ['fe-cucl2', 'Fe + CuCl₂ → FeCl₂ + Cu'],
  ['zn-pbno32', 'Zn + Pb(NO₃)₂ → Zn(NO₃)₂ + Pb'],
  ['cl-kbr', 'Cl₂ + 2KBr → 2KCl + Br₂'],
  ['cl-ki', 'Cl₂ + 2KI → 2KCl + I₂'],
])

const expectedGroups = {
  neutralization: ['hcl-naoh-phenolphthalein', 'h2so4-naoh', 'hno3-koh', 'hcl-caoh2', 'h2so4-koh', 'hcl-cuoh2'],
  metalAcid: [
    'cu-hno3', 'cu-hno3-conc', 'cu-h2so4-conc', 'zn-hno3', 'mg-hno3', 'fe-hno3-conc',
    'al-hno3-conc', 'fe-h2so4-conc', 'al-h2so4-conc', 'zn-h2so4-conc',
  ],
  metalDisplacement: ['fe-cuso4', 'zn-cuso4', 'cu-agno3', 'fe-cucl2', 'zn-pbno32', 'cl-kbr', 'cl-ki'],
  precipitates: ['cuso4-naoh', 'fecl3-naoh', 'feso4-naoh', 'agno3-nacl', 'agno3-ki', 'bacl2-h2so4', 'pbno32-ki', 'co2-caoh2'],
  gases: ['li-h2o', 'ca-h2o', 'kmno4-hcl', 'al-naoh-h2o', 'zn-naoh-h2o', 'na2co3-hcl', 'caco3-hcl', 'nh4cl-naoh', 'k2cr2o7-hcl'],
  indicators: ['naoh-phenolphthalein', 'hcl-litmus', 'naoh-litmus', 'hcl-methylorange'],
  combustionCombination: ['mg-o2', 'p-o2', 'fe-cl2', 'fe-s', 'h-cl', 'n-h', 's-o', 'si-o', 'h-o'],
  vigorous: ['na-h2o', 'k-h2o', 'h2o2-mno2'],
}

const catalogIds = new Set([...elements, ...compounds].map(({ id }) => id))

test('lists all curated entries and selected rule reactions once, with localized names', () => {
  const ids = [...curated.map(({ id }) => id), ...ruleEquations.keys()].sort()
  expect(reactionLibrary.map(({ id }) => id).sort()).toEqual(ids)
  expect(Object.keys(ru.reactionsLibrary.entries).sort()).toEqual(ids)
  expect(Object.keys(uz.reactionsLibrary.entries).sort()).toEqual(ids)
  expect(new Set(reactionLibrary.map(({ reactants }) => JSON.stringify([...reactants].sort()))).size).toBe(ids.length)
})

test('assigns each row to exactly one of the eight ordered groups, with localized headers', () => {
  expect(reactionGroups).toEqual(Object.keys(expectedGroups))
  expect(Object.keys(ru.reactionsLibrary.groups)).toEqual(reactionGroups)
  expect(Object.keys(uz.reactionsLibrary.groups)).toEqual(reactionGroups)
  expect(Object.values(expectedGroups).flat().sort()).toEqual(reactionLibrary.map(({ id }) => id).sort())
  for (const group of reactionGroups) {
    expect(reactionLibrary.filter((entry) => entry.group === group).map(({ id }) => id).sort())
      .toEqual([...expectedGroups[group]].sort())
  }
})

test.each(reactionLibrary)('$id loads valid reagents and gets the expected equation from the engine', (entry) => {
  expect(entry.reactants.length).toBeLessThanOrEqual(MAX_FLASK_SUBSTANCES)
  expect(new Set(entry.reactants).size).toBe(entry.reactants.length)
  for (const id of entry.reactants) expect(catalogIds.has(id), id).toBe(true)
  const result = react(entry.reactants)
  expect(result.source).not.toBe('none')
  expect(entry.result).toEqual(result)

  const original = curated.find(({ id }) => id === entry.id)
  if (original) {
    expect(entry.reactants).toEqual(original.reactants)
    if (original.implicitWater) expect(entry.reactants).toContain('h2o')
    const arrow = original.catalyst ? '—MnO₂→' : original.conditions?.length ? '—t°→' : '→'
    expect(result.equation).toBe(original.equation?.replace('→', arrow) ?? null)
  } else {
    expect(result.source).toBe('rules')
    expect(result.equation).toBe(ruleEquations.get(entry.id))
  }
})

test.each([
  ['agno3-nacl', ['agno3', 'nacl'], 'AgNO₃ + NaCl → AgCl↓ + NaNO₃'],
  ['bacl2-h2so4', ['bacl2', 'h2so4'], 'BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl'],
  ['na2co3-hcl', ['na2co3', 'hcl'], 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑'],
  ['nh4cl-naoh', ['nh4cl', 'naoh'], 'NH₄Cl + NaOH —t°→ NaCl + NH₃↑ + H₂O'],
  ['mg-o2', ['Mg', 'O'], '2Mg + O₂ —t°→ 2MgO'],
  ['h-o', ['H', 'O'], '2H₂ + O₂ —t°→ 2H₂O'],
] as const)('lists the classic reaction %s with its verified equation', (id, reactants, equation) => {
  expect(reactionLibrary.find((entry) => entry.id === id)).toMatchObject({ reactants, result: { equation } })
  expect(react(reactants)).toMatchObject({ equation })
})
