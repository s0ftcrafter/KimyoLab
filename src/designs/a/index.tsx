import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { resolveSubstance } from '../../engine'
import { DragLayer } from '../../lab/dnd'
import { useLab } from '../../lab/useLab'
import { FlaskStage } from './FlaskStage'
import { Instructions } from './Instructions'
import { shouldShowInstructions } from './instructions-visit'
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
  const reducedMotion = useSyncExternalStore(subscribeToMotion, systemReducedMotion, () => false)
  const [motionOverride, setMotionOverride] = useState(false)
  const simplified = lab.simplified || (reducedMotion && !motionOverride)
  const [dragOver, setDragOver] = useState(false)
  const [instructionsOpen, setInstructionsOpen] = useState(shouldShowInstructions)
  const [reactionsOpen, setReactionsOpen] = useState(false)
  const instructionsButton = useRef<HTMLButtonElement>(null)
  const reactionsButton = useRef<HTMLButtonElement>(null)
  const { add, select: inspect } = lab

  const drop = useCallback((id: string) => {
    add(id)
    if (resolveSubstance(id)?.kind === 'element') inspect(id)
  }, [add, inspect])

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
      setDragOver(Boolean(document.elementFromPoint(event.clientX, event.clientY)?.closest('.a-lab .a-stage')))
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
    <main className="a-lab" data-simplified={simplified} lang={lab.language}>
      <TopBar t={lab.t} language={lab.language} setLanguage={lab.setLanguage} simplified={simplified}
        toggleMotion={toggleMotion} instructionsButton={instructionsButton} openInstructions={() => setInstructionsOpen(true)}
        reactionsButton={reactionsButton} openReactions={() => setReactionsOpen(true)} />
      <ReagentsPanel lab={lab} inspect={inspect} />
      <FlaskStage lab={lab} onDrop={drop} dragOver={dragOver} simplified={simplified} />
      <TeacherPanel t={lab.t} language={lab.language} result={lab.result} reactionKey={lab.reactionKey} count={lab.flask.length} />
      <DragLayer />
      {instructionsOpen && <Instructions t={lab.t} close={closeInstructions} returnFocus={instructionsButton} />}
      {reactionsOpen && <ReactionsLibrary t={lab.t} close={() => setReactionsOpen(false)} returnFocus={reactionsButton} run={lab.runReaction} />}
    </main>
  )
}
