import type { ReactNode, RefObject } from 'react'
import type { Element } from '../../types/chemistry'
import { Icon } from './Icon'
import { categories, type Lab, type T } from './ui'

function CatalogDialog({ dialog, title, t, children }: {
  dialog: RefObject<HTMLDialogElement | null>; title: string; t: T; children: ReactNode
}) {
  return (
    <dialog className="b-dialog" ref={dialog} aria-label={title}>
      <div className="b-dialog-heading">
        <h2>{title}</h2>
        <form method="dialog">
          <button type="submit" className="b-button" aria-label={t('info.close')} title={t('info.close')}>
            <Icon name="close" />
          </button>
        </form>
      </div>
      {children}
    </dialog>
  )
}

export function LegendDialog({ dialog, t }: { dialog: RefObject<HTMLDialogElement | null>; t: T }) {
  return (
    <CatalogDialog dialog={dialog} title={t('b.legend')} t={t}>
      <ul className="b-legend-list">
        {categories.map((category) => (
          <li key={category}>
            <span className="b-category-swatch" data-category={category} aria-hidden="true" />
            {t(`element.categories.${category}`)}
          </li>
        ))}
      </ul>
    </CatalogDialog>
  )
}

export function ElementDialog({ dialog, element, language, t }: {
  dialog: RefObject<HTMLDialogElement | null>; element: Element | null
  language: Lab['language']; t: T
}) {
  const number = new Intl.NumberFormat(language === 'ru' ? 'ru' : 'uz-Latn', { maximumFractionDigits: 10, useGrouping: false })
  const missing = t('b.unknownValue')
  const facts = element ? [
    ['element.atomicNumber', number.format(element.z)],
    ['element.atomicMass', number.format(element.mass)],
    ['element.group', element.group ?? missing],
    ['element.period', element.period],
    ['element.state', t(`states.${element.state}`)],
    ['element.oxidationStates', element.oxidationStates.map((state) => state > 0 ? `+${state}` : state).join(', ') || missing],
    ['element.electronegativity', element.electronegativity === null ? missing : number.format(element.electronegativity)],
  ] as const : []

  return (
    <CatalogDialog dialog={dialog} title={t('info.title')} t={t}>
      {element && (
        <>
          <div className="b-element-identity">
            <span className="b-element-symbol" data-category={element.category}>{element.symbol}</span>
            <div>
              <h3>{element.name[language]}</h3>
              <p lang={language === 'ru' ? 'uz' : 'ru'}>{element.name[language === 'ru' ? 'uz' : 'ru']}</p>
              <p>{t(`element.categories.${element.category}`)}</p>
            </div>
          </div>
          <dl className="b-facts">
            {facts.map(([label, value]) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}
          </dl>
        </>
      )}
    </CatalogDialog>
  )
}
