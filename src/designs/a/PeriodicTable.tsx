import { memo } from 'react'
import { translate, type Lang } from '../../i18n'
import { elements, periodicPlaceholders, periodicPosition } from '../../lab/catalog'
import { useDraggableSubstance } from '../../lab/dnd'
import type { ElementSubstance } from '../../engine/substances'
import type { Element } from '../../types/chemistry'

const categories = [
  'alkali-metal', 'alkaline-earth-metal', 'transition-metal', 'post-transition-metal', 'metalloid',
  'nonmetal', 'halogen', 'noble-gas', 'lanthanide', 'actinide', 'unknown',
] satisfies Element['category'][]

const cells = elements.map((element) => ({ element, ...periodicPosition(element) }))

const PeriodicCell = memo(function PeriodicCell({ element, row, col, language, dimmed, open, inspect }: {
  element: ElementSubstance
  row: number
  col: number
  language: Lang
  dimmed: boolean
  open: boolean
  inspect: (id: string) => void
}) {
  const { style, ...drag } = useDraggableSubstance(element.id)
  const label = translate(language, 'a.elementLabel', { number: element.z, name: element.name[language], symbol: element.symbol })

  return (
    <button {...drag} type="button" className="a-element-cell" data-category={element.category}
      data-dimmed={dimmed} data-a-reagent={element.id} aria-label={label} title={label}
      aria-expanded={open} aria-controls={open ? 'a-element-card' : undefined} aria-describedby="a-periodic-keys"
      style={{ ...style, touchAction: 'var(--a-cell-touch, none)', gridRow: row, gridColumn: col }}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowDown') return
        event.preventDefault()
        inspect(element.id)
      }}>
      <span className="a-atomic-number">{element.z}</span>
      <span className="a-symbol">{element.symbol}</span>
      <span className="a-drag-grip" aria-hidden="true" />
    </button>
  )
})

export const PeriodicTable = memo(function PeriodicTable({ language, results, selected, inspect }: {
  language: Lang
  results: ReadonlySet<string>
  selected?: string
  inspect: (id: string) => void
}) {
  return (
    <>
      <span className="sr-only" id="a-periodic-keys">{translate(language, 'a.periodicKeys')}</span>
      <div className="a-periodic" role="group" aria-label={translate(language, 'catalog.tabs.elements')}>
        {periodicPlaceholders.map(({ row, col, label }) => (
          <span className="a-periodic-placeholder" key={row} aria-hidden="true" title={label} style={{ gridRow: row, gridColumn: col }} />
        ))}
        {cells.map(({ element, row, col }) => (
          <PeriodicCell key={element.id} element={element} row={row} col={col} language={language}
            dimmed={!results.has(element.id)} open={selected === element.id} inspect={inspect} />
        ))}
      </div>
      <ul className="a-legend" aria-label={translate(language, 'a.legend')}>
        {categories.map((category) => (
          <li key={category}><span data-category={category} aria-hidden="true" />{translate(language, `element.categories.${category}`)}</li>
        ))}
      </ul>
    </>
  )
})
