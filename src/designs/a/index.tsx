import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { resolveSubstance } from '../../engine'
import { DragLayer } from '../../lab/dnd'
import { useLab } from '../../lab/useLab'
import { useLabStore } from '../../store/useLabStore'
import { FlaskStage } from './FlaskStage'
import { Instructions } from './Instructions'
import { shouldShowInstructions } from './instructions-visit'
import { LabTabs, type LabTab } from './LabTabs'
import { useLayout } from './layout'
import { ReactionsLibrary } from './ReactionsLibrary'
import { ReagentsPanel } from './ReagentsPanel'
import { TeacherPanel } from './TeacherPanel'
import { TopBar } from './TopBar'
import './theme.css'

const motionQuery = '(prefers-reduced-motion: reduce)'
const systemReducedMotion = () => window.matchMedia(motionQuery).matches
const subscribeToMotion = (onChange: () => void) => {
  const media = window.matchMedia(motionQuery)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export default function DesignA() {
  const lab = useLab()
  const layout = useLayout()
  const phone = layout === 'phone'
  const tabbed = phone || layout === 'tablet-portrait'
  const [selectedTab, setTab] = useState<LabTab>('flask')
  const tab = !phone && selectedTab === 'equation' ? 'flask' : selectedTab
  const flaskTab = useRef<HTMLButtonElement>(null)
  const reducedMotion = useSyncExternalStore(subscribeToMotion, systemReducedMotion, () => false)
  const [motionOverride, setMotionOverride] = useState(false)
  const simplified = lab.simplified || (reducedMotion && !motionOverride)
  const [dragOver, setDragOver] = useState(false)
  const [instructionsOpen, setInstructionsOpen] = useState(shouldShowInstructions)
  const [reactionsOpen, setReactionsOpen] = useState(false)
  const instructionsButton = useRef<HTMLButtonElement>(null)
  const reactionsButton = useRef<HTMLButtonElement>(null)
  const { add, select: inspect } = lab

  const addReagent = useCallback((id: string) => {
    const previous = useLabStore.getState().reactionKey
    add(id)
    if (!tabbed || previous === useLabStore.getState().reactionKey) return
    if (document.activeElement?.matches('.a-reagents button:focus-visible')) flaskTab.current?.focus({ preventScroll: true })
    setTab('flask')
  }, [add, tabbed])

  const drop = useCallback((id: string) => {
    addReagent(id)
    if (!tabbed && resolveSubstance(id)?.kind === 'element') inspect(id)
  }, [addReagent, inspect, tabbed])

  useEffect(() => {
    let press: { x: number; y: number; pointer: number; dragged: boolean } | null = null

    function start(event: PointerEvent) {
      const source = event.target instanceof Element && event.target.closest<HTMLElement>('.a-lab [data-a-reagent]')
      if (!source || !event.isPrimary || event.button !== 0 || press) return
      press = { x: event.clientX, y: event.clientY, pointer: event.pointerId, dragged: false }
    }

    function move(event: PointerEvent) {
      if (press?.pointer !== event.pointerId) return
      press.dragged ||= Math.hypot(event.clientX - press.x, event.clientY - press.y) >= 6
      if (!press.dragged) return
      setDragOver(Boolean(document.elementFromPoint(event.clientX, event.clientY)?.closest('.a-lab :is(.a-stage, #a-view-tab-flask)')))
    }

    function cancel() {
      press = null
      setDragOver(false)
    }

    function release(event: PointerEvent) {
      if (press?.pointer !== event.pointerId) return
      cancel()
    }

    const listeners = new AbortController()
    const options = { capture: true, signal: listeners.signal }
    window.addEventListener('pointerdown', start, options)
    window.addEventListener('pointermove', move, options)
    window.addEventListener('pointerup', release, options)
    window.addEventListener('pointercancel', cancel, options)
    window.addEventListener('lostpointercapture', cancel, options)
    window.addEventListener('blur', cancel, { signal: listeners.signal })
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') cancel()
    }, options)
    return () => listeners.abort()
  }, [])

  function toggleMotion() {
    setMotionOverride(true)
    if (lab.simplified !== !simplified) lab.toggleSimplified()
  }

  function closeInstructions() {
    setInstructionsOpen(false)
  }

  return (
    <main className="a-lab" data-layout={layout} data-drag-over={dragOver} data-simplified={simplified} lang={lab.language}>
      <TopBar t={lab.t} language={lab.language} setLanguage={lab.setLanguage} simplified={simplified} phone={phone} compact={layout !== 'desktop'}
        toggleMotion={toggleMotion} instructionsButton={instructionsButton} openInstructions={() => setInstructionsOpen(true)}
        reactionsButton={reactionsButton} openReactions={() => setReactionsOpen(true)} />
      {tabbed && <LabTabs t={lab.t} tab={tab} select={setTab} phone={phone} onDrop={drop} flaskTab={flaskTab} />}
      <ReagentsPanel lab={lab} inspect={inspect} add={addReagent} tabbed={tabbed} hidden={tabbed && tab !== 'reagents'} />
      <div className="a-flask-view" id="a-view-flask" role={tabbed ? 'tabpanel' : undefined}
        aria-labelledby={tabbed ? 'a-view-tab-flask' : undefined} hidden={tabbed && tab !== 'flask'}>
        <FlaskStage lab={lab} onDrop={drop} dragOver={dragOver} simplified={simplified} phone={phone} tabbed={tabbed} />
        {!phone && <TeacherPanel t={lab.t} language={lab.language} result={lab.result} reactionKey={lab.reactionKey} count={lab.flask.length} />}
      </div>
      {phone && <TeacherPanel t={lab.t} language={lab.language} result={lab.result} reactionKey={lab.reactionKey} count={lab.flask.length}
        phone hidden={tab !== 'equation'} />}
      <DragLayer />
      {instructionsOpen && <Instructions t={lab.t} close={closeInstructions} returnFocus={instructionsButton} compact={layout !== 'desktop'} />}
      {reactionsOpen && <ReactionsLibrary t={lab.t} close={() => setReactionsOpen(false)} returnFocus={reactionsButton} phone={phone}
        run={(reactants) => {
          if (tabbed) setTab('flask')
          return lab.runReaction(reactants)
        }} />}
    </main>
  )
}
