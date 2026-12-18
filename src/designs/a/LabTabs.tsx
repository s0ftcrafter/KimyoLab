import { useRef, type KeyboardEvent, type RefObject, type TouchEvent } from 'react'
import type { useT } from '../../i18n'
import { useDropTarget } from '../../lab/dnd'

const phoneTabs = ['reagents', 'flask', 'equation'] as const
const tabletTabs = ['reagents', 'flask'] as const
const labels = { reagents: 'a.reagents', flask: 'flask.title', equation: 'a.equationTab' } as const
export type LabTab = typeof phoneTabs[number]

export function LabTabs({ t, tab, select, phone, onDrop, flaskTab }: {
  t: ReturnType<typeof useT>
  tab: LabTab
  select: (tab: LabTab) => void
  phone: boolean
  onDrop: (id: string) => void
  flaskTab: RefObject<HTMLButtonElement | null>
}) {
  const list = useRef<HTMLDivElement>(null)
  const drop = useDropTarget(onDrop)
  const tabs = phone ? phoneTabs : tabletTabs

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = { Home: 0, End: tabs.length - 1, ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length }[event.key]
    if (next === undefined) return
    event.preventDefault()
    select(tabs[next])
    list.current?.querySelectorAll('button')[next]?.focus()
  }

  function selectTouch(event: TouchEvent<HTMLButtonElement>, name: LabTab) {
    const touch = event.changedTouches[0]
    if (!touch || event.touches.length) return
    const target = document.elementFromPoint(touch.clientX, touch.clientY)
    if (event.currentTarget.contains(target)) select(name)
  }

  return (
    <div ref={list} className="a-lab-tabs a-panel" role="tablist" aria-label={t('app.title')}>
      {tabs.map((name, index) => (
        <div key={name} role="presentation" {...(name === 'flask' ? drop : {})}>
          <button type="button" role="tab" id={`a-view-tab-${name}`} aria-selected={tab === name}
            aria-controls={`a-view-${name}`} tabIndex={tab === name ? 0 : -1} ref={name === 'flask' ? flaskTab : undefined}
            onClick={() => select(name)} onTouchEnd={(event) => selectTouch(event, name)} onKeyDown={(event) => moveFocus(event, index)}>
            {t(labels[name])}
          </button>
        </div>
      ))}
    </div>
  )
}
