import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { formatFormula, type Substance } from '../../engine'
import { localized } from '../../i18n'
import { elements, filterCompounds, periodicPlaceholders, searchSubstances, type CompoundFilter } from '../../lab/catalog'
import { useDraggableSubstance } from '../../lab/dnd'
import { ElementDialog, LegendDialog } from './CatalogDialogs'
import { Icon } from './Icon'
import { elementInDirection, positionedElements, type PositionedElement } from './periodic'
import type { Lab } from './ui'

const filters = ['all', 'acids', 'alkalis', 'bases', 'salts', 'oxides', 'indicators', 'water', 'other'] as const satisfies CompoundFilter[]
type Filter = typeof filters[number]

function ElementButton({ element, lab, tabIndex, onFocus }: {
  element: PositionedElement; lab: Lab; tabIndex: number; onFocus: () => void
}) {
  const drag = useDraggableSubstance(element.id)
  const { language, selected, t } = lab
  const name = localized(element.name, language)
  const formula = formatFormula(element.formula)

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>) {
    if (!event.key.startsWith('Arrow')) return
    event.preventDefault()
    const next = elementInDirection(element, event.key)
    if (next) event.currentTarget.closest('.b-periodic')?.querySelector<HTMLButtonElement>(`[data-atomic="${next.z}"]`)?.focus()
  }

  return (
    <button
      {...drag}
      type="button"
      className="b-element"
      style={{ ...drag.style, gridColumn: element.col, gridRow: element.row > 7 ? element.row - 1 : element.row }}
      data-category={element.category}
      data-atomic={element.z}
      data-selected={selected?.id === element.id}
      tabIndex={tabIndex}
      onFocus={onFocus}
      onKeyDown={moveFocus}
      aria-label={t('b.elementLabel', { number: element.z, name, formula })}
      title={t('catalog.substanceLabel', { name, formula })}
    >
      <span>{element.z}</span>
      <strong>{element.symbol}</strong>
    </button>
  )
}

function PeriodicTable({ lab }: { lab: Lab }) {
  const { selected, select, t } = lab
  const [focused, setFocused] = useState(selected?.kind === 'element' ? selected.id : elements[0].id)

  return (
    <div className="b-catalog-scroll">
      <div role="group" aria-label={t('catalog.tabs.elements')} aria-describedby="b-periodic-instructions b-periodic-keys" className="b-periodic">
        <div className="b-periodic-note">
          <span className="b-periodic-line" aria-hidden="true" />
          <div>
            <p>{selected?.kind === 'element' ? t('catalog.substanceLabel', { name: selected.name, formula: selected.formattedFormula }) : t('b.elementCount', { count: elements.length })}</p>
            <p id="b-periodic-instructions">{t('b.periodicHint')}</p>
            <span className="sr-only" id="b-periodic-keys">{t('b.periodicKeys')}</span>
          </div>
        </div>
        {positionedElements.map((element) => (
          <ElementButton
            key={element.id} element={element} lab={lab} tabIndex={focused === element.id ? 0 : -1}
            onFocus={() => { setFocused(element.id); select(element.id) }}
          />
        ))}
        {periodicPlaceholders.map(({ row, col, label }) => (
          <span className="b-table-range" key={row} style={{ gridRow: row, gridColumn: col }}>{label.replace('–', '–\u200b')}</span>
        ))}
        {periodicPlaceholders.map(({ row, label }) => (
          <span className="b-series-range" key={row} style={{ gridRow: row + 2 }}>{label}</span>
        ))}
      </div>
    </div>
  )
}

function CompoundButton({ substance, lab }: { substance: Substance; lab: Lab }) {
  const { t, language } = lab
  const drag = useDraggableSubstance(substance.id)
  const name = localized(substance.name, language)
  const formula = formatFormula(substance.formula)

  return (
    <button type="button" className="b-compound" {...drag} aria-label={t('b.addSubstance', { name, formula })}>
      <strong>{formula}</strong>
      <span>{name}</span>
      <Icon name="add" />
    </button>
  )
}

function Compounds({ lab, query, setQuery, filter, setFilter }: {
  lab: Lab; query: string; setQuery: (query: string) => void; filter: Filter; setFilter: (filter: Filter) => void
}) {
  const { t, language } = lab
  const results = useMemo(() => {
    const available = filterCompounds(filter)
    if (!query.trim()) return available
    const matchingIds = new Set(searchSubstances(query, language).map(({ id }) => id))
    return available.filter(({ id }) => matchingIds.has(id))
  }, [filter, language, query])

  return (
    <div className="b-compounds">
      <div className="b-compound-controls">
        <label className="b-search">
          <Icon name="search" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
            aria-label={t('catalog.searchPlaceholder')} placeholder={t('catalog.searchPlaceholder')} />
        </label>
        <select value={filter} onChange={(event) => setFilter(event.target.value as Filter)} aria-label={t('b.filterCategory')}>
          {filters.map((value) => <option key={value} value={value}>{t(`catalog.filters.${value}`)}</option>)}
        </select>
      </div>
      <div className="b-catalog-scroll">
        {results.length > 0 ? (
          <ul className="b-compound-list">
            {results.map((substance) => <li key={substance.id}><CompoundButton substance={substance} lab={lab} /></li>)}
          </ul>
        ) : <p className="b-search-empty" role="status">{t('catalog.searchNoResults', { query })}</p>}
      </div>
    </div>
  )
}

export function Catalog({ lab }: { lab: Lab }) {
  const { t, selected } = lab
  const [tab, setTab] = useState<'elements' | 'compounds'>('elements')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const legend = useRef<HTMLDialogElement>(null)
  const details = useRef<HTMLDialogElement>(null)
  const selectedElement = elements.find(({ id }) => id === selected?.id) ?? null

  return (
    <section className="b-catalog" aria-label={t('b.catalog')}>
      <header className="b-catalog-header">
        <div className="b-catalog-tabs" role="group" aria-label={t('b.catalog')}>
          <button className="b-button" type="button" aria-pressed={tab === 'elements'} onClick={() => setTab('elements')}>
            <Icon name="table" />{t('catalog.tabs.elements')}
          </button>
          <button className="b-button" type="button" aria-pressed={tab === 'compounds'} onClick={() => setTab('compounds')}>
            <Icon name="catalog" />{t('catalog.tabs.compounds')}
          </button>
        </div>
        {tab === 'elements' && (
          <div className="b-catalog-actions">
            <button className="b-button" type="button" aria-haspopup="dialog" title={t('b.elementDetails')}
              disabled={!selectedElement} onClick={() => details.current?.showModal()}>
              <Icon name="info" />{t('b.elementDetails')}
            </button>
            <button className="b-button" type="button" aria-haspopup="dialog" title={t('b.legend')} onClick={() => legend.current?.showModal()}>
              <Icon name="legend" />{t('b.legend')}
            </button>
          </div>
        )}
      </header>
      {tab === 'elements' ? <PeriodicTable lab={lab} /> : <Compounds lab={lab} query={query} setQuery={setQuery} filter={filter} setFilter={setFilter} />}
      <ElementDialog dialog={details} element={selectedElement} language={lab.language} t={t} />
      <LegendDialog dialog={legend} t={t} />
    </section>
  )
}
