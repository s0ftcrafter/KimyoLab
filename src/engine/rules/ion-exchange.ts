import { balance } from '../balance'
import { classify, solubility } from '../classify'
import { ionicFormula, ionsForFormula } from '../ions'
import type { IonPair } from '../ions'
import { reaction } from '../products'
import type { Pair } from '../reagents'
import type { Substance } from '../substances'
import type { RuleResult } from '../types'

const sulfurAndCarbonSalts = new Set(['CO3^2-', 'S^2-', 'SO3^2-'])
const resistantSulfides = new Set(['Cu^2+', 'Pb^2+', 'Ag^+', 'Hg^2+'])
const acidStrength: Readonly<Record<string, number>> = {
  HCl: -7, HBr: -9, HI: -10, HNO3: -1.4, H2SO4: -3, H3PO4: 2.15, HF: 3.17, CH3COOH: 4.76, H2S: 7,
}
const weakAcids: Readonly<Record<string, number>> = { HF: 3.17, H3PO4: 2.15, CH3COOH: 4.76 }
const releases: Readonly<Record<string, string>> = {
  'CO3^2-': 'CO2', 'HCO3^-': 'CO2', 'SO3^2-': 'SO2', 'S^2-': 'H2S',
}
const hydrolysisCations: Readonly<Record<string, readonly string[]>> = {
  'CO3^2-': ['Al^3+', 'Cr^3+', 'Fe^3+'],
  'S^2-': ['Al^3+', 'Cr^3+', 'Mg^2+'],
}

interface ExchangeProduct {
  formulas: string[]
  drivesReaction: boolean
  usesWater?: boolean
  soluble?: boolean
}

function exchangeProduct(cation: string, anion: string, acid?: Substance): ExchangeProduct | null {
  const formula = ionicFormula(cation, anion)
  const status = solubility(cation, anion)
  if (cation === 'H^+') {
    if (releases[anion]) {
      const gas = releases[anion]
      const formulas = anion === 'S^2-' ? [gas] : anion === 'CO3^2-' ? ['H2O', gas] : [gas, 'H2O']
      return { formulas, drivesReaction: true }
    }
    if (formula === 'H2O' || (acid && acidStrength[acid.formula] < weakAcids[formula])) {
      return { formulas: [formula], drivesReaction: true }
    }
  }
  if (anion === 'OH^-') {
    if (cation === 'NH4^+') return { formulas: ['NH3', 'H2O'], drivesReaction: true }
    if (cation === 'Ag^+') return { formulas: ['Ag2O', 'H2O'], drivesReaction: true }
  }
  if (status === 'decomposes') {
    if (!hydrolysisCations[anion]?.includes(cation)) return null
    return { formulas: [ionicFormula(cation, 'OH^-'), releases[anion]], drivesReaction: true, usesWater: true }
  }
  return { formulas: [formula], drivesReaction: status === 'insoluble', soluble: status === 'soluble' }
}

function canExchange(substance: Substance, pair: IonPair, acid?: Substance): boolean {
  const kind = classify(substance)
  if (kind === 'acid' || kind === 'alkali') return true
  if (kind !== 'salt') return false
  if (acid && pair.anion === 'S^2-' && acid.formula === 'HNO3') return false
  const status = solubility(pair.cation, pair.anion)
  if (status === 'soluble') return true
  return Boolean(acid && status === 'insoluble' && sulfurAndCarbonSalts.has(pair.anion)
    && !(pair.anion === 'S^2-' && resistantSulfides.has(pair.cation)))
}

function exchangeOrder(substance: Substance): number {
  const kind = classify(substance)
  return kind === 'salt' ? 0 : kind === 'alkali' ? 1 : 2
}

function exchangeReagents(pair: Pair) {
  const [first, second] = [...pair].sort((a, b) => exchangeOrder(a) - exchangeOrder(b) || a.formula.localeCompare(b.formula, 'en'))
  const left = ionsForFormula(first.formula)
  const right = ionsForFormula(second.formula)
  const acid = classify(second) === 'acid' ? second : undefined
  if (!left || !right) return null
  if (!canExchange(first, left, acid) || !canExchange(second, right)) return null
  return { first, second, left, right, acid }
}

export function exchangeHasOnlySolubleProducts(pair: Pair): boolean {
  const reagents = exchangeReagents(pair)
  if (!reagents) return false
  const { left, right, acid } = reagents
  return exchangeProduct(left.cation, right.anion, acid)?.soluble === true
    && exchangeProduct(right.cation, left.anion, acid)?.soluble === true
}

export function ionExchange(pair: Pair): RuleResult | null {
  const reagents = exchangeReagents(pair)
  if (!reagents) return null
  const { first, second, left, right, acid } = reagents
  if (left.anion === right.anion) return null
  const reactants = [first.formula, second.formula]
  if (left.anion === 'HCO3^-' && right.anion === 'OH^-' && left.cation === right.cation) {
    return reaction(reactants, [ionicFormula(left.cation, 'CO3^2-'), 'H2O'], 'exchange', { aqueous: true })
  }
  if (left.cation === right.cation) return null
  const newLeft = exchangeProduct(left.cation, right.anion, acid)
  const newRight = exchangeProduct(right.cation, left.anion, acid)
  if (!newLeft || !newRight || !(newLeft.drivesReaction || newRight.drivesReaction)) return null
  const ammoniumWithBase = left.cation === 'NH4^+' && right.anion === 'OH^-'
  const participants = acid || (newLeft.drivesReaction && !ammoniumWithBase) ? [newLeft, newRight] : [newRight, newLeft]
  if (!newLeft.drivesReaction && classify(second) === 'salt') reactants.reverse()
  const products = [...new Set(participants.flatMap(({ formulas }) => formulas))]
  const water = products.indexOf('H2O')
  if (water >= 0 && !(acid && left.anion === 'CO3^2-')) {
    products.splice(water, 1)
    products.push('H2O')
  }
  if (newLeft.usesWater || newRight.usesWater) {
    reactants.push('H2O')
    if (!balance(reactants, products)) return null
  }
  return reaction(reactants, products, 'exchange', { aqueous: true })
}
