import { describe, expect, it } from 'vitest'
import { activityIndex, classify, isMoreActive, medium, resolveSubstance, solubility } from '../../src/engine'

describe('substance classification', () => {
  it.each([
    ['Na', 'metal-active'], ['Fe', 'metal'], ['Cu', 'metal-noble'], ['Co', 'metal-other'],
    ['Cl', 'nonmetal'], ['Ne', 'noble-gas'], ['hcl', 'acid'], ['naoh', 'alkali'],
    ['cuoh2', 'base-insoluble'], ['aloh3', 'base-amphoteric'], ['nacl', 'salt'],
    ['cao', 'oxide-basic'], ['co2', 'oxide-acidic'], ['zno', 'oxide-amphoteric'], ['co', 'oxide-neutral'],
    ['phenolphthalein', 'indicator'], ['h2o', 'water'], ['h2o2', 'other'],
  ])('classifies %s as %s', (id, expected) => {
    const substance = resolveSubstance(id)
    expect(substance).not.toBeNull()
    if (substance) expect(classify(substance)).toBe(expected)
  })

  it('uses element symbols and compound IDs', () => {
    expect(resolveSubstance('O')).toMatchObject({ kind: 'element', formula: 'O2' })
    expect(resolveSubstance('Cl')).toMatchObject({ formula: 'Cl2' })
    expect(resolveSubstance('cuso4')).toMatchObject({ kind: 'compound', formula: 'CuSO4' })
    expect(resolveSubstance('O2')).toBeNull()
    expect(resolveSubstance('CuSO4')).toBeNull()
    expect(resolveSubstance('invalid')).toBeNull()
  })

  it('uses only known positions when comparing activities', () => {
    expect(activityIndex('K')).toBeLessThan(activityIndex('H'))
    expect(activityIndex('Co')).toBe(-1)
    expect(isMoreActive('Cu', 'Ag')).toBe(true)
    expect(isMoreActive('Co', 'Cu')).toBe(false)
    expect(isMoreActive('Fe', 'Zn')).toBe(false)
    expect(isMoreActive('Fe', 'Fe')).toBe(false)
  })

  it('reads solubility by charged ion keys', () => {
    expect(solubility('Na^+', 'Cl^-')).toBe('soluble')
    expect(solubility('Ba^2+', 'SO4^2-')).toBe('insoluble')
    expect(solubility('Ca^2+', 'OH^-')).toBe('slightly')
    expect(solubility('Ag^+', 'OH^-')).toBe('decomposes')
    expect(solubility('bogus', 'OH^-')).toBe('none')
  })
})

describe('solution medium', () => {
  it.each([
    ['h2o', 'neutral'], ['nacl', 'neutral'], ['kno3', 'neutral'], ['baso4', 'neutral'],
    ['hcl', 'acid'], ['h2s', 'acid'], ['naoh', 'base'], ['caoh2', 'base'], ['cuoh2', 'neutral'],
    ['na2co3', 'base'], ['na2s', 'base'], ['na3po4', 'base'], ['na2sio3', 'base'],
    ['ch3coona', 'base'], ['nahco3', 'base'], ['na2so3', 'base'],
    ['nh4cl', 'acid'], ['alcl3', 'acid'], ['zncl2', 'acid'], ['cuso4', 'acid'], ['fecl3', 'acid'],
    ['NH4NO3', 'acid'], ['K2CO3', 'base'], ['H2CO3', 'acid'],
  ])('finds the medium of %s', (id, expected) => {
    expect(medium([id])).toBe(expected)
  })

  it('compares amounts in acid and alkali equivalents', () => {
    expect(medium([])).toBe('neutral')
    expect(medium(['hcl', 'naoh'])).toBe('neutral')
    expect(medium(['hcl', 'naoh', 'naoh'])).toBe('base')
    expect(medium(['h2so4', 'naoh'])).toBe('acid')
    expect(medium(['h2so4', 'naoh'], [1, 2])).toBe('neutral')
  })
})
