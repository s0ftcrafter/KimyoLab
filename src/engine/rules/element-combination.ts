import { classify } from '../classify'
import { reaction } from '../products'
import { orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import type { ElementSubstance } from '../substances'
import type { RuleResult } from '../types'

const oxygenProducts: Readonly<Record<string, string>> = {
  C: 'CO2', S: 'SO2', P: 'P2O5', H: 'H2O',
  Fe: 'Fe3O4', Mn: 'Mn3O4', Ba: 'BaO2', Na: 'Na2O', K: 'K2O', Li: 'Li2O',
  Mg: 'MgO', Al: 'Al2O3', Zn: 'ZnO', Ca: 'CaO', Cu: 'CuO',
}
const combustionObservations = {
  Fe: {
    ru: 'После поджигания железная вата ярко искрит.',
    uz: 'Mayda temir tolalari yoqilganda yorqin uchqunlar sochiladi.',
  },
  S: {
    ru: 'После поджигания сера горит синим пламенем.',
    uz: "Oltingugurt yoqilganda ko'k alanga bilan yonadi.",
  },
}
const inertInOxygen = new Set(['Au', 'Pt', 'Ag'])
const halogens = new Set(['Cl', 'Br', 'I'])
const hydrides = new Set(['Na', 'K', 'Ca'])
const metalStates: Readonly<Record<string, number>> = {
  Ti: 4, V: 5, Cr: 3, Co: 2, Ni: 2, Cu: 2, Hg: 2, Pb: 2, Pt: 4, Au: 3,
}
const specificStates: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  O: { Sn: 4 },
  Cl: { Fe: 3, Sn: 4 },
  Br: { Fe: 3, Sn: 4 },
  I: { Fe: 2, Cu: 1, Sn: 4 },
  S: { Fe: 2, Cu: 2 },
}

function binaryFormula(metal: ElementSubstance, nonmetal: string, anionCharge: number): string {
  const charge = specificStates[nonmetal]?.[metal.symbol] ?? metalStates[metal.symbol]
    ?? Math.min(...metal.oxidationStates.filter((state) => state > 0))
  if (!Number.isFinite(charge)) return ''
  const divisor = charge % anionCharge === 0 ? anionCharge : 1
  const cations = anionCharge / divisor
  const anions = charge / divisor
  return `${metal.symbol}${cations === 1 ? '' : cations}${nonmetal}${anions === 1 ? '' : anions}`
}

export function elementCombination(pair: Pair): RuleResult | null {
  if (pair[0].kind !== 'element' || pair[1].kind !== 'element') return null
  const [first, second] = orderedPair(pair, (substance) => classify(substance).startsWith('metal'))
  if (first.kind !== 'element' || second.kind !== 'element') return null

  if (first.symbol === 'O' || second.symbol === 'O') {
    const [fuel, oxygen] = first.symbol === 'O' ? [second, first] : [first, second]
    if (inertInOxygen.has(fuel.symbol)) return null
    const product = oxygenProducts[fuel.symbol]
      ?? (classify(fuel).startsWith('metal') ? binaryFormula(fuel, 'O', 2) : '')
    if (!product) return null
    const result = reaction([fuel.formula, oxygen.formula], [product], 'combustion')
    if (fuel.symbol === 'Fe' || fuel.symbol === 'S') {
      const observation = combustionObservations[fuel.symbol]
      result.description = {
        ru: `${observation.ru} ${result.description.ru}`,
        uz: `${observation.uz} ${result.description.uz}`,
      }
    }
    return result
  }
  if (!classify(first).startsWith('metal') || classify(second) !== 'nonmetal') return null

  const metal = first.symbol
  const partner = second.symbol
  if ((metal === 'Pt' && partner !== 'Cl') || (metal === 'Au' && !['Cl', 'Br'].includes(partner))) return null
  let product = ''
  if (halogens.has(partner)) product = binaryFormula(first, partner, 1)
  if (partner === 'S') product = binaryFormula(first, 'S', 2)
  if (partner === 'N' && metal === 'Li') product = 'Li3N'
  if (partner === 'H' && hydrides.has(metal)) product = binaryFormula(first, 'H', 1)
  return product ? reaction([first.formula, second.formula], [product], 'combination') : null
}
