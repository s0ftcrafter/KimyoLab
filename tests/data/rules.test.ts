import { expect, test } from 'vitest'
import compounds from '../../src/data/compounds.json'
import elements from '../../src/data/elements.json'
import ions from '../../src/data/ions.json'
import activityData from '../../src/data/rules/activity.json'
import gases from '../../src/data/rules/gases.json'
import indicators from '../../src/data/rules/indicators.json'
import solubility from '../../src/data/rules/solubility.json'
import type { ActivitySeries, GasInfo, IndicatorInfo, SolubilityEntry } from '../../src/types/chemistry'

const activity: ActivitySeries = activityData
const entries: Record<string, { solubility: string; precipitateColor: string | null }> = solubility.entries
const statuses = ['soluble', 'insoluble', 'slightly', 'decomposes', 'none'] satisfies SolubilityEntry['solubility'][]
const bubbles = ['low', 'medium', 'high'] satisfies GasInfo['bubbles'][]
const media = ['acid', 'neutral', 'base'] satisfies IndicatorInfo['transparentIn']
const colors = /^#[0-9a-fA-F]{6}$/
const cations = 'H^+ Li^+ Na^+ K^+ NH4^+ Ba^2+ Ca^2+ Mg^2+ Sr^2+ Al^3+ Cr^3+ Fe^2+ Fe^3+ Ni^2+ Co^2+ Mn^2+ Zn^2+ Ag^+ Hg^2+ Pb^2+ Sn^2+ Cu^2+'.split(' ')
const anions = 'OH^- F^- Cl^- Br^- I^- S^2- SO3^2- SO4^2- NO3^- PO4^3- CO3^2- SiO3^2- CH3COO^-'.split(' ')

test('uses known, unique elements in the school activity order', () => {
  const elementSymbols = new Set(elements.map(({ symbol }) => symbol))
  expect(new Set(activity.series).size).toBe(activity.series.length)
  for (const symbol of activity.series) {
    expect(elementSymbols.has(symbol), symbol).toBe(true)
  }
  const requiredOrder = ['K', 'Na', 'Mg', 'Zn', 'Fe', 'H', 'Cu', 'Ag', 'Au']
  let previousIndex = -1
  for (const symbol of requiredOrder) {
    const index = activity.series.indexOf(symbol)
    expect(index, symbol).toBeGreaterThan(previousIndex)
    previousIndex = index
  }
  expect(activity.reactsWithWater).toEqual(['Li', 'K', 'Ba', 'Ca', 'Na'])
  expect(activity.series).toEqual(expect.arrayContaining(activity.reactsWithWater))
  expect(activity.note.ru).toMatch(/\S/)
  expect(activity.note.uz).toMatch(/\S/)
})

test('covers every school solubility pair with recognized ions and valid colors', () => {
  const expectedPairs = cations.flatMap((cation) => anions.map((anion) => `${cation}|${anion}`))
  expect(new Set(Object.keys(entries))).toEqual(new Set(expectedPairs))
  for (const cation of cations) expect(ions).toHaveProperty(cation)
  for (const anion of anions) expect(ions).toHaveProperty(anion)
  for (const [pair, entry] of Object.entries(entries)) {
    expect(statuses, pair).toContain(entry.solubility)
    if (entry.solubility === 'insoluble' || entry.precipitateColor !== null) {
      expect(entry.precipitateColor, pair).toMatch(colors)
    }
  }
})

test.each([
  ['Ag^+|Cl^-', 'insoluble', '#ffffff'],
  ['Ag^+|Br^-', 'insoluble', '#f5f0b0'],
  ['Ag^+|I^-', 'insoluble', '#f0e050'],
  ['Ag^+|SO4^2-', 'slightly', '#ffffff'],
  ['Ag^+|OH^-', 'decomposes', '#64402d'],
  ['Ag^+|PO4^3-', 'insoluble', '#f0d000'],
  ['Ba^2+|SO4^2-', 'insoluble', '#ffffff'],
  ['Ca^2+|SO4^2-', 'slightly', '#ffffff'],
  ['Pb^2+|SO4^2-', 'insoluble', '#ffffff'],
  ['Pb^2+|Cl^-', 'slightly', '#ffffff'],
  ['Pb^2+|I^-', 'insoluble', '#ffd700'],
  ['Ca^2+|CO3^2-', 'insoluble', '#ffffff'],
  ['Ba^2+|CO3^2-', 'insoluble', '#ffffff'],
  ['Cu^2+|OH^-', 'insoluble', '#4fa3d9'],
  ['Fe^2+|OH^-', 'insoluble', '#6b8e5a'],
  ['Fe^3+|OH^-', 'insoluble', '#8b4513'],
  ['Al^3+|OH^-', 'insoluble', '#ffffff'],
  ['Zn^2+|OH^-', 'insoluble', '#ffffff'],
  ['Mg^2+|OH^-', 'insoluble', '#ffffff'],
  ['Ca^2+|OH^-', 'slightly', '#ffffff'],
  ['Ba^2+|OH^-', 'soluble', null],
  ['Zn^2+|S^2-', 'insoluble', '#ffffff'],
  ['Ca^2+|PO4^3-', 'insoluble', '#ffffff'],
  ['H^+|SiO3^2-', 'insoluble', '#ffffff'],
  ['H^+|SO4^2-', 'soluble', null],
  ['H^+|CO3^2-', 'decomposes', null],
  ['H^+|SO3^2-', 'decomposes', null],
  ['Na^+|Cl^-', 'soluble', null],
])('%s is %s with the expected precipitate color', (pair, status, color) => {
  expect(entries[pair]).toEqual({ solubility: status, precipitateColor: color })
})

test('catalog acids other than H2SiO3 are soluble', () => {
  for (const { formula, class: kind, ions: { cation, anion } } of compounds) {
    if (kind !== 'acid' || formula === 'H2SiO3') continue
    const pair = `${cation}|${anion}`
    expect(entries[pair]?.solubility, formula).toBe('soluble')
  }
})

test('uses the school conventions for soluble salts and unstable pairs', () => {
  for (const cation of cations) {
    for (const anion of ['NO3^-', 'CH3COO^-']) {
      const pair = `${cation}|${anion}`
      expect(entries[pair]?.solubility, pair).toBe('soluble')
    }
  }
  for (const cation of ['Na^+', 'K^+', 'NH4^+']) {
    for (const anion of anions) {
      const pair = `${cation}|${anion}`
      expect(entries[pair]?.solubility, pair).toBe('soluble')
    }
  }
  for (const pair of ['Al^3+|S^2-', 'Al^3+|CO3^2-', 'Cr^3+|CO3^2-', 'Fe^3+|CO3^2-']) {
    expect(entries[pair]?.solubility, pair).toBe('decomposes')
  }
  for (const cation of ['Cu^2+', 'Pb^2+', 'Ag^+', 'Fe^2+']) {
    expect(entries[`${cation}|S^2-`]).toEqual({ solubility: 'insoluble', precipitateColor: '#171717' })
  }
})

test('catalog solids agree with their precipitate colors', () => {
  for (const { formula, state, ions: { cation, anion }, color } of compounds) {
    if (state !== 'solid' || cation === null || anion === null) continue
    const rule = entries[`${cation}|${anion}`]
    expect(['insoluble', 'slightly'], formula).toContain(rule?.solubility)
    expect(rule?.precipitateColor, formula).toBe(color)
  }
})

test('lists the ten gases with localized observations', () => {
  expect(new Set(Object.keys(gases))).toEqual(new Set(['H2', 'O2', 'CO2', 'SO2', 'H2S', 'NH3', 'Cl2', 'NO2', 'NO', 'HCl']))
  for (const [formula, gas] of Object.entries(gases)) {
    expect(gas.name.ru, formula).toMatch(/\S/)
    expect(gas.name.uz, formula).toMatch(/\S/)
    expect(gas.test.ru, formula).toMatch(/\S/)
    expect(gas.test.uz, formula).toMatch(/\S/)
    expect(typeof gas.smell, formula).toBe('boolean')
    expect(bubbles, formula).toContain(gas.bubbles)
    if (gas.color !== null) expect(gas.color, formula).toMatch(colors)
  }
  for (const gas of [gases.H2, gases.O2, gases.CO2]) expect(gas.smell).toBe(false)
  for (const gas of [gases.H2S, gases.NH3, gases.SO2]) expect(gas.smell).toBe(true)
  expect(gases.NO2.color).toBe('#a54f27')
  expect(gases.Cl2.color).toBe('#a9b63a')
})

test('defines indicator colors for each indicator in the catalog', () => {
  const catalogIds = compounds.filter(({ class: kind }) => kind === 'indicator').map(({ id }) => id)
  expect(new Set(Object.keys(indicators))).toEqual(new Set(catalogIds))
  for (const [id, indicator] of Object.entries(indicators)) {
    const transparent = media.filter((medium) => indicator[medium] === 'none')
    expect(indicator.transparentIn, id).toEqual(transparent)
    for (const medium of media) {
      if (indicator[medium] !== 'none') expect(indicator[medium], id).toMatch(colors)
    }
  }
  expect(indicators.phenolphthalein).toEqual({
    acid: 'none',
    neutral: 'none',
    base: '#e0218a',
    transparentIn: ['acid', 'neutral'],
  })
})
