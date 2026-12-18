import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { searchSubstances, type CompoundFilter } from '../../lab/catalog'
import type { useLab } from '../../lab/useLab'
import { CompoundList } from './CompoundList'
import { ElementCard } from './ElementCard'
import { PeriodicTable } from './PeriodicTable'

type Tab = 'elements' | 'compounds'
const tabs = ['elements', 'compounds'] as const

export function ReagentsPanel({ lab, inspect, add, tabbed, hidden }: {
  lab: ReturnType<typeof useLab>
  inspect: (id: string | null) => void
  add: (id: string) => void
  tabbed: boolean
  hidden: boolean
}) {
  const { t, language, selected } = lab
  const [tab, setTab] = useState<Tab>('elements')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<CompoundFilter>('all')
  const results = useMemo(() => new Set(searchSubstances(query, language).map(({ id }) => id)), [query, language])
  const refs = useRef<Partial<Record<Tab, HTMLButtonElement | null>>>({})
  const catalog = useRef<HTMLElement>(null)
  const element = tab === 'elements' && selected?.kind === 'element' ? selected : null

  function changeTab(next: Tab) {
    setTab(next)
    inspect(null)
  }

  function tabKey(event: KeyboardEvent) {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return
    event.preventDefault()
    const next = event.key === 'Home' ? 'elements' : event.key === 'End' ? 'compounds' : tabs[Number(tab === 'elements')]
    changeTab(next)
    refs.current[next]?.focus()
  }

  useEffect(() => {
    if (!element || hidden) return
    const id = element.id
    function onEscape(event: globalThis.KeyboardEvent) {
      if (event.key !== 'Escape' || (event.target instanceof Element && event.target.closest('dialog[open]'))) return
      event.preventDefault()
      inspect(null)
      catalog.current?.querySelector<HTMLButtonElement>(`[data-a-reagent="${id}"]`)?.focus()
    }
    window.addEventListener('keydown', onEscape)
    return () => window.removeEventListener('keydown', onEscape)
  }, [element, hidden, inspect])

  function closeCard() {
    if (!element) return
    inspect(null)
    catalog.current?.querySelector<HTMLButtonElement>(`[data-a-reagent="${element.id}"]`)?.focus()
  }

  return (
    <section id="a-view-reagents" className="a-panel a-reagents" hidden={hidden} role={tabbed ? 'tabpanel' : undefined}
      aria-labelledby={tabbed ? 'a-view-tab-reagents' : undefined} aria-label={tabbed ? undefined : t('a.reagents')} ref={catalog}>
      <div className="a-tabs" role="tablist" aria-label={t('a.reagents')}>
        {tabs.map((name) => (
          <button key={name} id={`a-tab-${name}`} type="button" role="tab" aria-selected={tab === name}
            aria-controls={`a-catalog-${name}`} tabIndex={tab === name ? 0 : -1}
            ref={(node) => { refs.current[name] = node }} onClick={() => changeTab(name)} onKeyDown={tabKey}>
            {t(`catalog.tabs.${name}`)}
          </button>
        ))}
      </div>
      <label className="a-search">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="10" cy="10" r="6" /><path d="m14.5 14.5 6 6" />
        </svg>
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)}
          placeholder={t('catalog.searchPlaceholder')} aria-label={t('catalog.searchPlaceholder')} />
      </label>
      <div className="a-tab-panel" id="a-catalog-elements" role="tabpanel" aria-labelledby="a-tab-elements" hidden={tab !== 'elements'}>
        {tab === 'elements' && <PeriodicTable language={language} results={results} selected={element?.id} inspect={inspect} />}
      </div>
      <div className="a-tab-panel" id="a-catalog-compounds" role="tabpanel" aria-labelledby="a-tab-compounds" hidden={tab !== 'compounds'}>
        {tab === 'compounds' && <CompoundList language={language} results={results} query={query} filter={filter} setFilter={setFilter} t={t} />}
      </div>
      {element && <ElementCard key={element.id} element={element} language={language} t={t} close={closeCard} add={() => {
        closeCard()
        add(element.id)
      }} />}
    </section>
  )
}
