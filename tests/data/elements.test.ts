import { expect, test } from 'vitest'
import elements from '../../src/data/elements.json'
import type { Element } from '../../src/types/chemistry'

const categories = [
  'alkali-metal',
  'alkaline-earth-metal',
  'transition-metal',
  'post-transition-metal',
  'metalloid',
  'nonmetal',
  'halogen',
  'noble-gas',
  'lanthanide',
  'actinide',
  'unknown',
] satisfies Element['category'][]

const states = ['solid', 'liquid', 'gas', 'unknown'] satisfies Element['state'][]
const bySymbol = new Map(elements.map((element) => [element.symbol, element]))

test('lists all 118 unique elements in atomic-number order', () => {
  expect(elements).toHaveLength(118)
  expect(elements.map(({ z }) => z)).toEqual(Array.from({ length: 118 }, (_, i) => i + 1))
  expect(bySymbol.size).toBe(118)
})

test.each(elements)('$symbol has valid element data', (element) => {
  expect(element.symbol).toMatch(/^[A-Z][a-z]?$/)
  expect(element.name.ru).toMatch(/\S/)
  expect(element.name.uz).toMatch(/\S/)
  expect(Number.isFinite(element.mass)).toBe(true)
  expect(element.mass).toBeGreaterThan(0)
  expect(Number.isInteger(element.period)).toBe(true)
  expect(element.period).toBeGreaterThanOrEqual(1)
  expect(element.period).toBeLessThanOrEqual(7)
  if (element.group !== null) {
    expect(Number.isInteger(element.group)).toBe(true)
    expect(element.group).toBeGreaterThanOrEqual(1)
    expect(element.group).toBeLessThanOrEqual(18)
  }
  expect(categories).toContain(element.category)
  expect(states).toContain(element.state)
  expect(element.color).toMatch(/^#[0-9a-fA-F]{6}$/)
  expect(Array.isArray(element.oxidationStates)).toBe(true)
  expect(element.oxidationStates.every(Number.isInteger)).toBe(true)
  if (element.electronegativity !== null) {
    expect(Number.isFinite(element.electronegativity)).toBe(true)
  }
  expect(element.formula).toMatch(/\S/)
})

test.each([
  [1, 'H2'],
  [7, 'N2'],
  [8, 'O2'],
  [9, 'F2'],
  [17, 'Cl2'],
  [35, 'Br2'],
  [53, 'I2'],
])('element %i uses the diatomic formula %s', (z, formula) => {
  expect(elements.find((element) => element.z === z)?.formula).toBe(formula)
})

test.each([
  ['Cu', 63.546],
  ['Fe', 55.845],
  ['O', 15.999],
  ['Cl', 35.45],
])('%s has an atomic weight near %f', (symbol, mass) => {
  expect(bySymbol.get(symbol)?.mass).toBeCloseTo(mass, 3)
})

test('uses the expected categories, states, and Uzbek names', () => {
  expect(bySymbol.get('Na')?.category).toBe('alkali-metal')
  expect(bySymbol.get('Br')?.state).toBe('liquid')
  expect(bySymbol.get('Hg')?.state).toBe('liquid')
  expect(bySymbol.get('Fe')?.name.uz).toBe('Temir')
  expect(bySymbol.get('S')?.name.uz).toBe('Oltingugurt')
})
