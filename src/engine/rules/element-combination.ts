import { classify } from '../classify'
import { reaction } from '../products'
import { orderedPair } from '../reagents'
import type { Pair } from '../reagents'
import type { ElementSubstance } from '../substances'
import type { ReactionCondition, RuleResult } from '../types'

const oxygenProducts: Readonly<Record<string, string>> = {
  C: 'CO2', S: 'SO2', P: 'P2O5', H: 'H2O',
  Fe: 'Fe3O4', Mn: 'Mn3O4', Ba: 'BaO2', Na: 'Na2O2', K: 'KO2', Li: 'Li2O', Rb: 'RbO2', Cs: 'CsO2',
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
const nitrides: Readonly<Record<string, string>> = { Li: 'Li3N', Mg: 'Mg3N2', Ca: 'Ca3N2' }
const roomTemperatureMetals = new Set(['Li', 'Na', 'K'])
const lithiumNitridation = {
  ru: 'При комнатной температуре процесс может идти медленно.',
  uz: 'Xona haroratida jarayon sekin kechishi mumkin.',
}
const otherElementCombinations: [string[], string, Parameters<typeof reaction>[3]][] = [
  [['H2', 'Cl2'], 'HCl', {
    conditions: ['light'], markGas: false,
    conditionDescription: {
      ru: 'Реакция идёт на свету или при поджигании.',
      uz: "Reaksiya yorug'likda yoki yondirilganda boradi.",
    },
  }],
  [['H2', 'Br2'], 'HBr', { conditions: ['heat'] }],
  [['H2', 'I2'], 'HI', { conditions: ['heat'], reversible: true }],
  [['H2', 'F2'], 'HF', {
    vigorous: true,
    conditionDescription: {
      ru: 'При комнатной температуре реакция протекает со взрывом.',
      uz: 'Xona haroratida reaksiya portlash bilan kechadi.',
    },
  }],
  [['H2', 'S'], 'H2S', { conditions: ['heat'] }],
  [['N2', 'H2'], 'NH3', {
    conditions: ['heat', 'pressure', 'catalyst'], catalyst: 'Fe', reversible: true, markGas: false,
  }],
  [['C', 'H2'], 'CH4', { conditions: ['heat', 'catalyst'], catalyst: 'Ni' }],
  [['Si', 'O2'], 'SiO2', { conditions: ['heat'] }],
  [['N2', 'O2'], 'NO', {
    conditions: ['heat'], reversible: true, markGas: false,
    conditionDescription: {
      ru: 'Реакция идёт только при очень высокой температуре (электрический разряд).',
      uz: 'Reaksiya faqat juda yuqori haroratda (elektr razryadida) boradi.',
    },
  }],
]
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
  if (pair[0].formula === pair[1].formula) return null
  const special = otherElementCombinations.find(([reactants]) => pair.every(({ formula }) => reactants.includes(formula)))
  if (special) {
    const [reactants, product, options] = special
    return reaction([...reactants], [product], 'combination', options)
  }
  const [first, second] = orderedPair(pair, (substance) => classify(substance).startsWith('metal'))
  if (first.kind !== 'element' || second.kind !== 'element') return null

  if (first.symbol === 'O' || second.symbol === 'O') {
    const [fuel, oxygen] = first.symbol === 'O' ? [second, first] : [first, second]
    if (inertInOxygen.has(fuel.symbol)) return null
    const product = oxygenProducts[fuel.symbol]
      ?? (classify(fuel).startsWith('metal') ? binaryFormula(fuel, 'O', 2) : '')
    if (!product) return null
    const conditions: ReactionCondition[] = roomTemperatureMetals.has(fuel.symbol) ? [] : ['ignition']
    const result = reaction([fuel.formula, oxygen.formula], [product], 'combustion', { conditions })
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
  if (partner === 'N') product = nitrides[metal] ?? ''
  if (partner === 'H' && hydrides.has(metal)) product = binaryFormula(first, 'H', 1)
  if (!product) return null
  const reactants = [first.formula, second.formula]
  if (product === 'Li3N') return reaction(reactants, [product], 'combination', { conditionDescription: lithiumNitridation })
  const conditions: ReactionCondition[] = partner === 'Cl' && roomTemperatureMetals.has(metal) ? [] : ['heat']
  return reaction(reactants, [product], 'combination', { conditions })
}
