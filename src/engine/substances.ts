import compoundData from '../data/compounds.json'
import elementData from '../data/elements.json'
import type { Compound, Element } from '../types/chemistry'

export type ElementSubstance = Element & { kind: 'element'; id: string }
export type CompoundSubstance = Compound & { kind: 'compound' }
export type Substance = ElementSubstance | CompoundSubstance

const elements = new Map<string, ElementSubstance>(
  (elementData as Element[]).map((element) => [element.symbol, { ...element, id: element.symbol, kind: 'element' }]),
)
const compounds = new Map<string, CompoundSubstance>(
  (compoundData as Compound[]).map((compound) => [compound.id, { ...compound, kind: 'compound' }]),
)
const formulas = new Map<string, Substance>()
for (const substance of [...elements.values(), ...compounds.values()]) {
  if (!formulas.has(substance.formula)) formulas.set(substance.formula, substance)
}

export function resolveSubstance(id: string): Substance | null {
  return elements.get(id) ?? compounds.get(id) ?? null
}

export function substanceByFormula(formula: string): Substance | null {
  return formulas.get(formula) ?? null
}
