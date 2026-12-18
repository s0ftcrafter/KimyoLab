import { expect, test } from 'vitest'
import { balance, formatEquation, isBalanced } from '../../src/engine'

const equations: [string, number[]][] = [
  ['Na + H2O -> NaOH + H2', [2, 2, 2, 1]],
  ['Ca + H2O -> Ca(OH)2 + H2', [1, 2, 1, 1]],
  ['K + H2O -> KOH + H2', [2, 2, 2, 1]],
  ['HCl + NaOH -> NaCl + H2O', [1, 1, 1, 1]],
  ['H2SO4 + NaOH -> Na2SO4 + H2O', [1, 2, 1, 2]],
  ['Ca(OH)2 + H3PO4 -> Ca3(PO4)2 + H2O', [3, 2, 1, 6]],
  ['Zn + HCl -> ZnCl2 + H2', [1, 2, 1, 1]],
  ['Al + HCl -> AlCl3 + H2', [2, 6, 2, 3]],
  ['Al + H2SO4 -> Al2(SO4)3 + H2', [2, 3, 1, 3]],
  ['Fe + CuSO4 -> FeSO4 + Cu', [1, 1, 1, 1]],
  ['Cu + AgNO3 -> Cu(NO3)2 + Ag', [1, 2, 1, 2]],
  ['CuSO4 + NaOH -> Cu(OH)2 + Na2SO4', [1, 2, 1, 1]],
  ['FeCl3 + NaOH -> Fe(OH)3 + NaCl', [1, 3, 1, 3]],
  ['AgNO3 + NaCl -> AgCl + NaNO3', [1, 1, 1, 1]],
  ['BaCl2 + Na2SO4 -> BaSO4 + NaCl', [1, 1, 1, 2]],
  ['Na2CO3 + HCl -> NaCl + H2O + CO2', [1, 2, 2, 1, 1]],
  ['CaCO3 + HCl -> CaCl2 + H2O + CO2', [1, 2, 1, 1, 1]],
  ['NH4Cl + NaOH -> NaCl + NH3 + H2O', [1, 1, 1, 1, 1]],
  ['Na2S + HCl -> NaCl + H2S', [1, 2, 2, 1]],
  ['Na2SO3 + HCl -> NaCl + SO2 + H2O', [1, 2, 2, 1, 1]],
  ['Pb(NO3)2 + KI -> PbI2 + KNO3', [1, 2, 1, 2]],
  ['CaO + H2O -> Ca(OH)2', [1, 1, 1]],
  ['Na2O + H2O -> NaOH', [1, 1, 2]],
  ['SO3 + H2O -> H2SO4', [1, 1, 1]],
  ['P2O5 + H2O -> H3PO4', [1, 3, 2]],
  ['CO2 + Ca(OH)2 -> CaCO3 + H2O', [1, 1, 1, 1]],
  ['CuO + H2SO4 -> CuSO4 + H2O', [1, 1, 1, 1]],
  ['Fe2O3 + HCl -> FeCl3 + H2O', [1, 6, 2, 3]],
  ['ZnO + NaOH -> Na2ZnO2 + H2O', [1, 2, 1, 1]],
  ['Al2O3 + HCl -> AlCl3 + H2O', [1, 6, 2, 3]],
  ['Al(OH)3 + NaOH -> NaAlO2 + H2O', [1, 1, 1, 2]],
  ['Mg + O2 -> MgO', [2, 1, 2]],
  ['Al + O2 -> Al2O3', [4, 3, 2]],
  ['Fe + O2 -> Fe2O3', [4, 3, 2]],
  ['Fe + Cl2 -> FeCl3', [2, 3, 2]],
  ['Fe + S -> FeS', [1, 1, 1]],
  ['Na + Cl2 -> NaCl', [2, 1, 2]],
  ['C + O2 -> CO2', [1, 1, 1]],
  ['S + O2 -> SO2', [1, 1, 1]],
  ['P + O2 -> P2O5', [4, 5, 2]],
  ['H2 + O2 -> H2O', [2, 1, 2]],
  ['C3H8 + O2 -> CO2 + H2O', [1, 5, 3, 4]],
  ['CH4 + O2 -> CO2 + H2O', [1, 2, 1, 2]],
  ['C2H6 + O2 -> CO2 + H2O', [2, 7, 4, 6]],
  ['Cu + HNO3 -> Cu(NO3)2 + NO + H2O', [3, 8, 3, 2, 4]],
  ['Cu + HNO3 -> Cu(NO3)2 + NO2 + H2O', [1, 4, 1, 2, 2]],
  ['Cu + H2SO4 -> CuSO4 + SO2 + H2O', [1, 2, 1, 1, 2]],
  ['KMnO4 + HCl -> KCl + MnCl2 + Cl2 + H2O', [2, 16, 2, 2, 5, 8]],
  ['Zn + HNO3 -> Zn(NO3)2 + NH4NO3 + H2O', [4, 10, 4, 1, 3]],
  ['H2O2 -> H2O + O2', [2, 2, 1]],
  ['K2Cr2O7 + HCl -> KCl + CrCl3 + Cl2 + H2O', [1, 14, 2, 2, 3, 7]],
  ['CuSO4·5H2O -> CuSO4 + H2O', [1, 1, 5]],
]

const ionicEquations: [string, number[]][] = [
  ['Ba^2+ + SO4^2- -> BaSO4', [1, 1, 1]],
  ['Cu^2+ + OH^- -> Cu(OH)2', [1, 2, 1]],
  ['Cu^+ -> Cu + Cu^2+', [2, 1, 1]],
]

function splitEquation(equation: string): [string[], string[]] {
  const [reactants, products] = equation.split(' -> ')
  return [reactants.split(' + '), products.split(' + ')]
}

test.each(equations)('balances %s', (equation, expected) => {
  const [reactants, products] = splitEquation(equation)
  expect(balance(reactants, products)).toEqual(expected)
  expect(isBalanced(reactants, products, expected)).toBe(true)
})

test.each(ionicEquations)('balances atoms and charge in %s', (equation, expected) => {
  const [reactants, products] = splitEquation(equation)
  expect(balance(reactants, products, { charges: true })).toEqual(expected)
  expect(isBalanced(reactants, products, expected)).toBe(true)
})

test.each([
  'H2O -> O2',
  'C + O2 -> CO + CO2',
  'H2 + O2 -> H2',
  'H2 + H2O -> O2',
])('returns null for %s', (equation) => {
  const [reactants, products] = splitEquation(equation)
  expect(balance(reactants, products)).toBeNull()
})

test('requires species on both sides', () => {
  expect(balance([], ['O2'])).toBeNull()
  expect(balance(['H2O'], [])).toBeNull()
  expect(isBalanced([], [], [])).toBe(false)
})

test('enforces charge conservation when requested', () => {
  expect(balance(['Fe^2+'], ['Fe^3+'])).toEqual([1, 1])
  expect(isBalanced(['Fe^2+'], ['Fe^3+'], [1, 1])).toBe(true)
  expect(balance(['Fe^2+'], ['Fe^3+'], { charges: true })).toBeNull()
  expect(balance(['Cu^+'], ['Cu', 'Cu^2+'])).toBeNull()
})

test('keeps exact atom totals above the safe integer limit', () => {
  const reactants = ['H9007199254740991O9007199254740990', 'H']
  const products = ['H9007199254740990O9007199254740989']
  const expected = [9007199254740989, 1, 9007199254740990]

  expect(balance(reactants, products)).toEqual(expected)
  expect(isBalanced(reactants, products, expected)).toBe(true)
  expect(isBalanced(reactants, products, [expected[0], 2, expected[2]])).toBe(false)
})

test('rejects coefficients beyond the safe integer limit', () => {
  expect(() => balance(['H9007199254740991', 'O9007199254740990'], ['HO'])).toThrow(RangeError)
})

test.each([
  { coeffs: [2, 1, 1] },
  { coeffs: [2, 1] },
  { coeffs: [0, 0, 0] },
  { coeffs: [1, 0.5, 1] },
  { coeffs: [-2, -1, -2] },
])('rejects invalid coefficients $coeffs', ({ coeffs }) => {
  expect(isBalanced(['H2', 'O2'], ['H2O'], coeffs)).toBe(false)
})

test('formats coefficients, subscripts, and the gas mark', () => {
  expect(formatEquation(['Na', 'H2O'], ['NaOH', 'H2'], [2, 2, 2, 1], { H2: '↑' }))
    .toBe('2Na + 2H₂O → 2NaOH + H₂↑')
})

test('formats a precipitate mark and preserves ionic charge notation', () => {
  expect(formatEquation(['Ba^2+', 'SO4^2-'], ['BaSO4'], [1, 1, 1], { BaSO4: '↓' }))
    .toBe('Ba^2+ + SO₄^2- → BaSO₄↓')
})
