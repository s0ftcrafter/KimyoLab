import { expect, test } from 'vitest'
import {
  compounds, elements, filterCompounds, periodicPlaceholders, periodicPosition, searchSubstances,
  type CompoundFilter,
} from '../src/lab/catalog'
import type { Lang } from '../src/i18n'

test.each([
  ['ЖЕЛЕЗО', 'ru', 'Fe'],
  ['серная кислота', 'ru', 'h2so4'],
  ['TeMiR', 'uz', 'Fe'],
  ['SULFAT KISLOTA', 'uz', 'h2so4'],
  ['H2SO4', 'ru', 'h2so4'],
  ['h2so4', 'uz', 'h2so4'],
  [' H ₂ SO ₄ ', 'ru', 'h2so4'],
  ['темир', 'ru', null],
] satisfies [string, Lang, string | null][])('searches for %s in %s', (query, lang, id) => {
  const matches = searchSubstances(query, lang).map((substance) => substance.id)
  if (id === null) expect(matches).toEqual([])
  else expect(matches).toContain(id)
})

test('matches either localized name and returns the full catalog for a blank query', () => {
  expect(searchSubstances('железо', 'uz').map(({ id }) => id)).toContain('Fe')
  expect(searchSubstances('temir', 'ru').map(({ id }) => id)).toContain('Fe')
  expect(searchSubstances('  ', 'ru')).toEqual([...elements, ...compounds])
})

test('filters the catalog by compound class or metallic element', () => {
  const groups: CompoundFilter[] = ['acids', 'bases', 'salts', 'oxides', 'indicators', 'water', 'other']
  expect(filterCompounds('all')).toEqual(compounds)
  expect(groups.map((filter) => filterCompounds(filter).length)).toEqual([11, 13, 64, 21, 4, 1, 2])
  expect(groups.flatMap(filterCompounds)).toHaveLength(compounds.length)
  expect(filterCompounds('alkalis')).toHaveLength(5)
  expect(filterCompounds('bases')).toEqual(expect.arrayContaining([...filterCompounds('alkalis')]))
  const metals = filterCompounds('metals')
  expect(metals).toHaveLength(84)
  expect(metals.every(({ kind }) => kind === 'element')).toBe(true)
  expect(metals.map(({ id }) => id)).toContain('Fe')
  expect(metals.map(({ id }) => id)).not.toContain('H')
})

test.each([
  ['H', 1, 1], ['He', 1, 18], ['Fe', 4, 8],
  ['La', 9, 3], ['Lu', 9, 17], ['Ac', 10, 3], ['Lr', 10, 17], ['Og', 7, 18],
] as const)('places %s at row %i column %i', (symbol, row, col) => {
  expect(periodicPosition(elements.find((element) => element.symbol === symbol)!)).toEqual({ row, col })
})

test('keeps all 118 grid positions unique and reserves the two group 3 placeholders', () => {
  const positions = elements.map(periodicPosition)
  expect(positions.every(({ row, col }) => row !== 8 && row >= 1 && row <= 10 && col >= 1 && col <= 18)).toBe(true)
  const cells = new Set(positions.map(({ row, col }) => `${row}:${col}`))
  expect(cells.size).toBe(118)
  expect(periodicPlaceholders).toEqual([
    { row: 6, col: 3, label: '57–71' },
    { row: 7, col: 3, label: '89–103' },
  ])
  for (const { row, col } of periodicPlaceholders) expect(cells.has(`${row}:${col}`)).toBe(false)
})
