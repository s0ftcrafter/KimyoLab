import type { LocalizedText } from '../types/chemistry'
import type { ReactionConditions, ReactionCondition } from './types'

const phrases: Record<ReactionCondition, LocalizedText> = {
  heat: { ru: 'при нагревании', uz: 'qizdirilganda' },
  ignition: { ru: 'при поджигании', uz: 'yondirilganda' },
  catalyst: { ru: 'в присутствии катализатора', uz: 'katalizator ishtirokida' },
  light: { ru: 'на свету', uz: "yorug'likda" },
  pressure: { ru: 'при повышенном давлении', uz: 'yuqori bosimda' },
}

export function describeConditions(
  description: LocalizedText,
  { conditions, catalyst }: ReactionConditions,
  custom?: LocalizedText,
): LocalizedText {
  if (!conditions.length && !custom) return description
  const notes = custom ?? {
    ru: `Реакция идёт ${conditions.map((condition) => condition === 'catalyst' && catalyst
      ? `${phrases.catalyst.ru} (${catalyst})` : phrases[condition].ru).join(', ').replace(/, ([^,]+)$/, ' и $1')}.`,
    uz: `Reaksiya ${conditions.map((condition) => condition === 'catalyst' && catalyst
      ? `${catalyst} ${phrases.catalyst.uz}` : phrases[condition].uz).join(', ').replace(/, ([^,]+)$/, ' va $1')} boradi.`,
  }
  return { ru: `${description.ru} ${notes.ru}`, uz: `${description.uz} ${notes.uz}` }
}
