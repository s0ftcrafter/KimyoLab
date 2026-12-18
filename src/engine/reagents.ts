import { parseFormula } from './parse'
import type { ElementSubstance, Substance } from './substances'

export type Pair = readonly [Substance, Substance]

export function orderedPair(pair: Pair, first: (substance: Substance) => boolean): Pair {
  return first(pair[0]) ? pair : [pair[1], pair[0]]
}

export function cationKey(symbol: string, charge: number): string {
  return `${symbol}^${charge === 1 ? '' : charge}+`
}

export function lowestMetalIon(metal: ElementSubstance): string {
  return cationKey(metal.symbol, Math.min(...metal.oxidationStates.filter((state) => state > 0)))
}

export function oxideCation(formula: string): string | null {
  const atoms = parseFormula(formula)
  const metal = Object.keys(atoms).find((symbol) => symbol !== 'O')
  if (!metal || Object.keys(atoms).length !== 2) return null
  const charge = 2 * atoms.O / atoms[metal]
  return Number.isInteger(charge) && charge > 0 ? cationKey(metal, charge) : null
}

export const amphotericAnions: Readonly<Record<string, string>> = {
  'Al^3+': 'AlO2^-',
  'Zn^2+': 'ZnO2^2-',
  'Cr^3+': 'CrO2^-',
}

export const acidicOxideAnions: Readonly<Record<string, string>> = {
  CO2: 'CO3^2-', SO2: 'SO3^2-', SO3: 'SO4^2-', P2O5: 'PO4^3-', SiO2: 'SiO3^2-',
}
