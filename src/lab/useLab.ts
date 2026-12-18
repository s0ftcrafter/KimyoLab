import { useMemo } from 'react'
import { formatFormula, resolveSubstance, type Substance } from '../engine'
import { localized, useT, type Lang } from '../i18n'
import { useLabStore } from '../store/useLabStore'

export function displaySubstance(substance: Substance, language: Lang) {
  return {
    ...substance,
    name: localized(substance.name, language),
    formattedFormula: formatFormula(substance.formula),
  }
}

export function useLab() {
  const {
    flask: ids, lastResult, reactionKey, addToFlask, removeFromFlask, clearFlask, runReaction,
    selectSubstance, selectedSubstance, language, setLanguage, simplifiedAnimations, toggleSimplified,
  } = useLabStore()
  const t = useT()
  const flask = useMemo(
    () => ids.map(resolveSubstance).filter((substance) => substance !== null)
      .map((substance) => displaySubstance(substance, language)),
    [ids, language],
  )
  const selected = selectedSubstance === null ? null : resolveSubstance(selectedSubstance)

  return {
    flask, result: lastResult, reactionKey, add: addToFlask, remove: removeFromFlask, clear: clearFlask, runReaction,
    select: selectSubstance, selected: selected && displaySubstance(selected, language),
    language, setLanguage, t, simplified: simplifiedAnimations, toggleSimplified,
  }
}
