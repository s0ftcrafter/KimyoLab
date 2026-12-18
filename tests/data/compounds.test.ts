import { expect, test } from 'vitest'
import compounds from '../../src/data/compounds.json'
import elements from '../../src/data/elements.json'
import ionData from '../../src/data/ions.json'
import type { Compound, Ion } from '../../src/types/chemistry'

const classes = [
  'acid', 'base', 'alkali', 'salt', 'oxide-basic', 'oxide-acidic',
  'oxide-amphoteric', 'oxide-neutral', 'indicator', 'water', 'other',
] satisfies Compound['class'][]
const states = ['solid', 'liquid', 'gas', 'solution'] satisfies Compound['state'][]
const colors = /^#[0-9a-fA-F]{6}$/
const ionPattern = /^[A-Za-z0-9()]+\^(\d*)([+-])$/
const elementSymbols = new Set(elements.map(({ symbol }) => symbol))
const ions: Record<string, Omit<Ion, 'kind'> & { kind: string }> = ionData

test('includes 90 to 120 compounds with unique lowercase ASCII ids', () => {
  expect(compounds.length).toBeGreaterThanOrEqual(90)
  expect(compounds.length).toBeLessThanOrEqual(120)
  expect(new Set(compounds.map(({ id }) => id)).size).toBe(compounds.length)
})

test('includes the required school compounds', () => {
  const requiredFormulas = `
    HCl H2SO4 HNO3 H3PO4 H2S HBr HI HF CH3COOH
    NaOH KOH LiOH Ca(OH)2 Ba(OH)2 Cu(OH)2 Fe(OH)2 Fe(OH)3 Mg(OH)2 Al(OH)3 Zn(OH)2
    NaCl KCl CaCl2 BaCl2 MgCl2 AlCl3 ZnCl2 FeCl2 FeCl3 CuCl2 NH4Cl
    Na2SO4 K2SO4 CuSO4 FeSO4 ZnSO4 MgSO4 Al2(SO4)3 NiSO4
    NaNO3 KNO3 AgNO3 Pb(NO3)2 Cu(NO3)2 Ca(NO3)2 Ba(NO3)2
    Na2CO3 K2CO3 NaHCO3 CaCO3 BaCO3 Na3PO4 Na2S Na2SO3 Na2SiO3
    KI KBr NaBr NaF KMnO4 K2CrO4 K2Cr2O7 CoCl2 BaSO4 AgCl AgBr AgI PbI2 Ca3(PO4)2 CH3COONa
    CaO Na2O K2O MgO BaO CuO Fe2O3 FeO ZnO Al2O3 CO2 SO2 SO3 P2O5 SiO2 NO2 CO MnO2 NO
    H2O C20H14O4 Litmus C14H14N3NaO3S Universal H2O2 NH3
  `.trim().split(/\s+/)

  expect(compounds.map(({ formula }) => formula)).toEqual(expect.arrayContaining(requiredFormulas))
})

test.each(compounds)('$formula has valid catalog data', (compound) => {
  expect(compound.id).toMatch(/^[a-z][a-z0-9]*(?:-conc)?$/)
  expect(compound.name.ru).toMatch(/\S/)
  expect(compound.name.uz).toMatch(/\S/)
  expect(compound.name.uz).toMatch(/^[\x20-\x7e]+$/)
  expect(classes).toContain(compound.class)
  expect(states).toContain(compound.state)
  expect(compound.color).toMatch(colors)
  expect(Array.isArray(compound.tags)).toBe(true)
  expect(compound.tags.every((tag) => typeof tag === 'string' && /\S/.test(tag))).toBe(true)

  if (compound.class !== 'indicator' || !['Litmus', 'Universal'].includes(compound.formula)) {
    expect(compound.formula).toMatch(/^(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d+)+$/)
    for (const symbol of compound.formula.match(/[A-Z][a-z]?/g) ?? []) {
      expect(elementSymbols.has(symbol), symbol).toBe(true)
    }
  }

  const { cation, anion } = compound.ions
  if (['acid', 'alkali', 'base', 'salt'].includes(compound.class)) {
    expect(cation).toMatch(ionPattern)
    expect(anion).toMatch(ionPattern)
    expect(ions[cation ?? '']?.kind).toBe('cation')
    expect(ions[anion ?? '']?.kind).toBe('anion')
  } else {
    expect(compound.ions).toEqual({ cation: null, anion: null })
  }

  if (compound.class === 'acid') expect(cation).toBe('H^+')
  if (compound.class === 'alkali' || compound.class === 'base') expect(anion).toBe('OH^-')
})

test.each(['hno3', 'h2so4'])('%s has a separate concentrated variant', (id) => {
  const dilute = compounds.find((compound) => compound.id === id)!
  const concentrated = compounds.find((compound) => compound.id === `${id}-conc`)!
  expect(dilute.tags).not.toContain('concentrated')
  expect(concentrated).toMatchObject({
    formula: dilute.formula, ions: dilute.ions, class: 'acid', tags: expect.arrayContaining(['concentrated']),
  })
})

test.each(['Al(OH)3', 'Zn(OH)2'])('%s is an amphoteric base', (formula) => {
  expect(compounds.find((compound) => compound.formula === formula)).toMatchObject({
    class: 'base',
    tags: expect.arrayContaining(['amphoteric']),
  })
})

test.each(Object.entries(ions))('%s has valid ion data', (id, ion) => {
  expect(id).toMatch(ionPattern)
  const [, magnitude, sign] = ionPattern.exec(id) ?? []
  expect(ion.charge).toBe(Number(magnitude || 1) * (sign === '+' ? 1 : -1))
  expect(ion.kind).toBe(sign === '+' ? 'cation' : 'anion')
  expect(ion.name.ru).toMatch(/\S/)
  expect(ion.name.uz).toMatch(/\S/)
  expect(ion.name.uz).toMatch(/^[\x20-\x7e]+$/)
  if (ion.color !== null) expect(ion.color).toMatch(colors)
})
