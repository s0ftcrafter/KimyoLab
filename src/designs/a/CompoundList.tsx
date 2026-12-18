import { useMemo } from 'react'
import { formatFormula } from '../../engine'
import type { CompoundSubstance } from '../../engine/substances'
import { localized, type Lang, type useT } from '../../i18n'
import { filterCompounds, type CompoundFilter } from '../../lab/catalog'
import { useDraggableSubstance } from '../../lab/dnd'

const filters = ['all', 'acids', 'alkalis', 'bases', 'salts', 'oxides', 'indicators', 'water', 'other'] as const

function CompoundCard({ compound, language, t }: { compound: CompoundSubstance; language: Lang; t: ReturnType<typeof useT> }) {
  const { style, ...drag } = useDraggableSubstance(compound.id)
  const name = localized(compound.name, language)
  const formula = formatFormula(compound.formula)
  const indicator = compound.class === 'indicator'
  const colorless = compound.color === '#ffffff' && compound.state !== 'solid'
    || ['#e8f4ff', '#e8f8ff'].includes(compound.color) && (compound.state === 'liquid' || compound.state === 'solution')

  return (
    <button type="button" {...drag} style={{ ...style, touchAction: 'pan-y' }} className="a-compound" data-a-reagent={compound.id}
      aria-label={t('a.addSubstance', { name, formula })} title={t('catalog.substanceLabel', { name, formula })}>
      <span className="a-compound-swatch" data-colorless={colorless} style={colorless ? undefined : { backgroundColor: compound.color }} aria-hidden="true" />
      <span className="a-compound-text">
        <strong>{indicator ? name : formula}</strong>
        {!indicator && <span>{name}</span>}
      </span>
      <span className="a-drag-grip" aria-hidden="true" />
    </button>
  )
}

export function CompoundList({ results, query, filter, setFilter, language, t }: {
  results: ReadonlySet<string>
  query: string
  filter: CompoundFilter
  setFilter: (filter: CompoundFilter) => void
  language: Lang
  t: ReturnType<typeof useT>
}) {
  const compounds = useMemo(() => filterCompounds(filter).filter((compound): compound is CompoundSubstance =>
    compound.kind === 'compound' && results.has(compound.id) && (filter !== 'bases' || compound.class === 'base'),
  ), [filter, results])

  return (
    <>
      <div className="a-filters" role="group" aria-label={t('a.filterCategory')}>
        {filters.map((name) => (
          <button key={name} className="a-button" type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {t(name === 'other' ? 'a.other' : `catalog.filters.${name}`)}
          </button>
        ))}
      </div>
      <div className="a-compound-list" role="region" aria-label={t('catalog.tabs.compounds')} tabIndex={0}>
        {compounds.length ? compounds.map((compound) => <CompoundCard key={compound.id} compound={compound} language={language} t={t} />)
          : <p role="status">{t(query.trim() ? 'catalog.searchNoResults' : 'a.emptyFilter', { query })}</p>}
      </div>
    </>
  )
}
