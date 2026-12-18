import { useEffect, useRef } from 'react'
import type { Lang, useT } from '../../i18n'
import type { useLab } from '../../lab/useLab'

type Element = Extract<NonNullable<ReturnType<typeof useLab>['selected']>, { kind: 'element' }>

export function ElementCard({ element, language, t, close, add }: {
  element: Element
  language: Lang
  t: ReturnType<typeof useT>
  close: () => void
  add: () => void
}) {
  const addButton = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    addButton.current?.focus({ preventScroll: true })
  }, [])

  const format = new Intl.NumberFormat(language, { maximumFractionDigits: 5, useGrouping: false })
  const unknown = t('a.unknownValue')
  const fields = [
    ['element.atomicNumber', element.z],
    ['element.atomicMass', format.format(element.mass)],
    ['a.groupPeriod', t('a.groupPeriodValue', { group: element.group ?? unknown, period: element.period })],
    ['element.state', t(`states.${element.state}`)],
    ['element.oxidationStates', element.oxidationStates.map((state) => state > 0 ? `+${state}` : String(state)).join(', ') || unknown],
    ['element.electronegativity', element.electronegativity === null ? unknown : format.format(element.electronegativity)],
  ]

  return (
    <section className="a-element-card a-panel" id="a-element-card" aria-labelledby="a-element-name">
      <div className="a-element-card-header">
        <div className="a-element-emblem" data-category={element.category} aria-hidden="true">{element.symbol}</div>
        <h2 id="a-element-name">{element.name}</h2>
        <button className="a-button a-close" type="button" aria-label={t('info.close')} onClick={close}>{t('a.closeMark')}</button>
      </div>
      <dl>
        {fields.map(([key, value]) => <div key={key}><dt>{t(String(key))}</dt><dd>{value}</dd></div>)}
      </dl>
      <button type="button" className="a-button a-add" ref={addButton} onClick={add}>{t('a.add')}</button>
    </section>
  )
}
