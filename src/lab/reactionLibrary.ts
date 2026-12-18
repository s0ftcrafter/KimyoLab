import curated from '../data/curated.json'
import { classify, formatFormula, react, resolveSubstance, type ReactionResult } from '../engine'
import type { CuratedReaction } from '../types/chemistry'

export const reactionGroups = [
  'neutralization', 'metalAcid', 'metalDisplacement', 'precipitates', 'gases', 'indicators', 'combustionCombination', 'vigorous',
] as const
type ReactionGroup = typeof reactionGroups[number]

const ruleReactants = [
  ['H', 'Cl'], ['N', 'H'], ['S', 'O'], ['Si', 'O'], ['H', 'O'],
  ['h2so4', 'naoh'], ['hno3', 'koh'], ['hcl', 'caoh2'], ['h2so4', 'koh'], ['hcl', 'cuoh2'],
  ['Zn', 'cuso4'], ['Cu', 'agno3'], ['Fe', 'cucl2'], ['Zn', 'pbno32'], ['Cl', 'kbr'], ['Cl', 'ki'],
] as const

function reactionGroup(id: string, result: ReactionResult, classes: ReturnType<typeof classify>[]): ReactionGroup {
  if (result.effects.some(({ kind }) => kind === 'vigorous')) return 'vigorous'
  if (result.type === 'neutralization') return 'neutralization'
  if (result.type === 'indicator') return 'indicators'
  if (result.type === 'combustion' || result.type === 'combination') return 'combustionCombination'
  if (result.effects.some(({ kind }) => kind === 'precipitate')) return 'precipitates'
  if (classes.includes('acid') && classes.some((kind) => kind.startsWith('metal'))) return 'metalAcid'
  if (result.ruleId === 'halogen-displacement' || result.effects.some(({ kind }) => kind === 'deposit')) return 'metalDisplacement'
  if (result.effects.some(({ kind }) => kind === 'gas')) return 'gases'
  throw new Error(`No library group for ${id}`)
}

function libraryEntry(id: string, reactants: readonly string[]) {
  const result = react(reactants)
  const substances = reactants.map((id) => resolveSubstance(id)!)

  return {
    id, reactants, result,
    group: reactionGroup(id, result, substances.map(classify)),
    inputFormulas: substances.map(({ formula }) => formatFormula(formula)).join(' + '),
  }
}

export const reactionLibrary = [
  ...(curated as CuratedReaction[]).map(({ id, reactants, implicitWater }) =>
    libraryEntry(id, implicitWater && !reactants.includes('h2o') ? [...reactants, 'h2o'] : reactants),
  ),
  ...ruleReactants.map((reactants) => libraryEntry(reactants.join('-').toLowerCase(), reactants)),
]
