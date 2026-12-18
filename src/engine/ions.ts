import ionData from '../data/ions.json'
import solubilityData from '../data/rules/solubility.json'
import type { Ion, SolubilityEntry } from '../types/chemistry'
import { substanceByFormula } from './substances'

export interface IonPair {
  cation: string
  anion: string
}

export const ions: Record<string, Ion> = {
  ...(ionData as Record<string, Ion>),
  'H^-': { charge: -1, kind: 'anion', name: { ru: 'Гидрид-ион', uz: 'Gidrid ioni' }, color: null },
  'Cr^2+': { charge: 2, kind: 'cation', name: { ru: 'Ион хрома(II)', uz: 'Xrom(II) ioni' }, color: null },
  'AlO2^-': { charge: -1, kind: 'anion', name: { ru: 'Алюминат-ион', uz: 'Alyuminat ioni' }, color: null },
  'ZnO2^2-': { charge: -2, kind: 'anion', name: { ru: 'Цинкат-ион', uz: 'Sinkat ioni' }, color: null },
  'CrO2^-': { charge: -1, kind: 'anion', name: { ru: 'Хромит-ион', uz: 'Xromit ioni' }, color: null },
}

export const ionFormula = (ion: string): string => ion.split('^')[0]

export function ionicFormula(cation: string, anion: string): string {
  const positive = Math.abs(ions[cation]?.charge ?? 1)
  const negative = Math.abs(ions[anion]?.charge ?? 1)
  let divisor = positive
  let remainder = negative
  while (remainder) [divisor, remainder] = [remainder, divisor % remainder]

  function group(ion: string, count: number) {
    const formula = ionFormula(ion)
    if (count === 1) return formula
    return `${/^[A-Z][a-z]?$/.test(formula) ? formula : `(${formula})`}${count}`
  }

  if (cation === 'H^+' && anion === 'OH^-') return 'H2O'
  if (anion === 'CH3COO^-' && positive === 1) return 'CH3COO' + ionFormula(cation)
  return group(cation, negative / divisor) + group(anion, positive / divisor)
}

const table: Record<string, SolubilityEntry> = solubilityData.entries as Record<string, SolubilityEntry>
const soluble = { solubility: 'soluble', precipitateColor: null } as const
const unspecified = { solubility: 'none', precipitateColor: null } as const

export function solubilityEntry(cation: string, anion: string): SolubilityEntry {
  const entry = table[`${cation}|${anion}`]
  if (entry) return entry
  if (ions[cation]?.kind !== 'cation' || ions[anion]?.kind !== 'anion') return unspecified
  if (cation === 'H^+' && anion === 'HCO3^-') return { solubility: 'decomposes', precipitateColor: null }
  if (anion === 'NO3^-' || anion === 'HCO3^-' || ['Li^+', 'Na^+', 'K^+', 'NH4^+'].includes(cation)) return soluble
  if (cation === 'Cr^2+' && ['Cl^-', 'Br^-', 'I^-', 'SO4^2-'].includes(anion)) return soluble
  return unspecified
}

const pairsByFormula = new Map<string, IonPair>()
for (const [cation, ion] of Object.entries(ions)) {
  if (ion.kind !== 'cation' || cation === 'H3O^+') continue
  for (const [anion, other] of Object.entries(ions)) {
    if (other.kind === 'anion') pairsByFormula.set(ionicFormula(cation, anion), { cation, anion })
  }
}

export function ionsForFormula(formula: string): IonPair | null {
  const substance = substanceByFormula(formula)
  if (substance?.kind === 'compound') {
    const { cation, anion } = substance.ions
    return cation && anion ? { cation, anion } : null
  }
  return substance ? null : pairsByFormula.get(formula) ?? null
}
