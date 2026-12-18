import { classify } from '../engine/classify'
import { compounds, elements, type Substance } from '../engine/substances'
import { localized, type Lang } from '../i18n'
import type { Compound, Element } from '../types/chemistry'

export { compounds, elements }

const substances = [...elements, ...compounds]

function normalize(value: string) {
  return value.replace(/\s/g, '').replace(/[₀-₉]/g, (digit) => String(digit.charCodeAt(0) - 0x2080)).toLowerCase()
}

export function searchSubstances(query: string, lang: Lang): Substance[] {
  const term = normalize(query)
  const otherLanguage = lang === 'ru' ? 'uz' : 'ru'

  return substances.filter((substance) =>
    normalize(localized(substance.name, lang)).includes(term) ||
    normalize(substance.name[otherLanguage]).includes(term) ||
    normalize(substance.formula).includes(term) ||
    (substance.kind === 'element' && normalize(substance.symbol).includes(term)),
  )
}

const classesByFilter = {
  acids: ['acid'],
  bases: ['base', 'alkali'],
  alkalis: ['alkali'],
  salts: ['salt'],
  oxides: ['oxide-basic', 'oxide-acidic', 'oxide-amphoteric', 'oxide-neutral'],
  indicators: ['indicator'],
  water: ['water'],
  other: ['other'],
} satisfies Record<string, Compound['class'][]>

export type CompoundFilter = 'all' | 'metals' | keyof typeof classesByFilter

export function filterCompounds(filter: CompoundFilter): readonly Substance[] {
  if (filter === 'all') return compounds
  if (filter === 'metals') {
    return elements.filter((element) => {
      const classification = classify(element)
      return classification === 'metal' || classification.startsWith('metal-')
    })
  }

  const classes: readonly Compound['class'][] = classesByFilter[filter]
  return compounds.filter((compound) => classes.includes(compound.class))
}

export const periodicPlaceholders = [
  { row: 6, col: 3, label: '57–71' },
  { row: 7, col: 3, label: '89–103' },
] as const

export function periodicPosition({ z, period, group }: Pick<Element, 'z' | 'period' | 'group'>) {
  if (z >= 57 && z <= 71) return { row: 9, col: z - 57 + 3 }
  if (z >= 89 && z <= 103) return { row: 10, col: z - 89 + 3 }
  if (group === null) throw new Error(`Missing group for element ${z}`)
  return { row: period, col: group }
}
