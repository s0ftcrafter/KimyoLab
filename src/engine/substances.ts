import compoundData from '../data/compounds.json'
import elementData from '../data/elements.json'
import type { Compound, Element } from '../types/chemistry'

export type ElementSubstance = Element & { kind: 'element'; id: string }
export type CompoundSubstance = Compound & { kind: 'compound' }
export type Substance = ElementSubstance | CompoundSubstance

export const elements: readonly ElementSubstance[] = (elementData as Element[]).map(
  (element) => ({ ...element, id: element.symbol, kind: 'element' }),
)
export const compounds: readonly CompoundSubstance[] = (compoundData as Compound[]).map(
  (compound) => ({ ...compound, kind: 'compound' }),
)
const substancesById = new Map([...compounds, ...elements].map((substance) => [substance.id, substance]))
const formulas = new Map<string, Substance>()
for (const substance of [...elements, ...compounds]) {
  if (!formulas.has(substance.formula)) formulas.set(substance.formula, substance)
}

export function resolveSubstance(id: string): Substance | null {
  return substancesById.get(id) ?? null
}

export function substanceByFormula(formula: string): Substance | null {
  return formulas.get(formula) ?? null
}
