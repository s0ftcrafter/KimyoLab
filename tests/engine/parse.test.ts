import { expect, test } from 'vitest'
import { formatFormula, parseFormula, parseIon } from '../../src/engine/parse'

const formulas: [string, Record<string, number>][] = [
  ['Ca(OH)2', { Ca: 1, O: 2, H: 2 }],
  ['Al2(SO4)3', { Al: 2, S: 3, O: 12 }],
  ['Fe2(SO4)3', { Fe: 2, S: 3, O: 12 }],
  ['(NH4)2SO4', { N: 2, H: 8, S: 1, O: 4 }],
  ['K4[Fe(CN)6]', { K: 4, Fe: 1, C: 6, N: 6 }],
  ['[Fe(CN)6]2', { Fe: 2, C: 12, N: 12 }],
  ['CH3COOH', { C: 2, H: 4, O: 2 }],
  ['C20H14O4', { C: 20, H: 14, O: 4 }],
  ['H2O', { H: 2, O: 1 }],
  ['O2', { O: 2 }],
  ['CuSO4·5H2O', { Cu: 1, S: 1, O: 9, H: 10 }],
  ['CuSO4*5H2O', { Cu: 1, S: 1, O: 9, H: 10 }],
  ['CuSO4.5H2O', { Cu: 1, S: 1, O: 9, H: 10 }],
  ['CuSO4·H2O', { Cu: 1, S: 1, O: 5, H: 2 }],
  ['2(NH4)2SO4·H2O', { N: 4, H: 18, S: 2, O: 9 }],
  ['H2(g)↑', { H: 2 }],
  ['CaCO3↓', { Ca: 1, C: 1, O: 3 }],
  ['H2O(l)', { H: 2, O: 1 }],
  ['SO4^2-(aq)', { S: 1, O: 4 }],
  ['NH4^+', { N: 1, H: 4 }],
  ['Xx2', { Xx: 2 }],
]

test.each(formulas)('counts atoms in %s', (formula, counts) => {
  expect(parseFormula(formula)).toEqual(counts)
})

const ions: [string, string, number, Record<string, number>][] = [
  ['Fe^3+', 'Fe', 3, { Fe: 1 }],
  ['Cl^-', 'Cl', -1, { Cl: 1 }],
  ['SO4^2-', 'SO4', -2, { S: 1, O: 4 }],
  ['Cr2O7^2-', 'Cr2O7', -2, { Cr: 2, O: 7 }],
  ['NH4(aq)^+', 'NH4', 1, { N: 1, H: 4 }],
  ['[Fe(CN)6]^4-(aq)', '[Fe(CN)6]', -4, { Fe: 1, C: 6, N: 6 }],
]

test.each(ions)('parses the ion %s', (ion, formula, charge, counts) => {
  expect(parseIon(ion)).toEqual({ formula, charge, counts })
})

test.each([
  ['h2O', /unexpected token "h"/i],
  ['H2@O', /unexpected token "@"/i],
  ['Ca(OH', /missing closing "\)"/i],
  ['K4[Fe(CN)6)', /unbalanced/i],
  ['H2O)', /unbalanced/i],
  ['', /empty/i],
  ['Ca()2', /empty/i],
  ['CuSO4··5H2O', /empty/i],
  ['CuSO4·', /empty/i],
  ['CuSO4·5', /empty/i],
  ['H0', /zero multiplier/i],
  ['SO4^2', /unexpected token "\^"/i],
  ['(H9007199254740991)2', /atom count.*too large/i],
])('rejects invalid formula %j', (formula, error) => {
  expect(() => parseFormula(formula)).toThrow(error)
})

test.each(['Fe', 'Fe3+', 'Fe^0+', 'Fe^+3'])('rejects invalid ion notation %s', (ion) => {
  expect(() => parseIon(ion)).toThrow(/expected a charge/i)
})

test.each([
  ['H2SO4', 'H₂SO₄'],
  ['Ca(OH)2', 'Ca(OH)₂'],
  ['K4[Fe(CN)6]', 'K₄[Fe(CN)₆]'],
  ['[Fe(CN)6]2', '[Fe(CN)₆]₂'],
  ['C20H14O4', 'C₂₀H₁₄O₄'],
  ['CuSO4·5H2O', 'CuSO₄·5H₂O'],
  ['CuSO4*12H2O', 'CuSO₄*12H₂O'],
  ['CuSO4.5H2O', 'CuSO₄.5H₂O'],
  ['2H2O', '2H₂O'],
  ['SO4^2-(aq)', 'SO₄^2-(aq)'],
  ['H2↑', 'H₂↑'],
])('formats %s as %s', (formula, display) => {
  expect(formatFormula(formula)).toBe(display)
})
