import { createElement, useCallback, type MouseEvent, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { create } from 'zustand'
import { resolveSubstance } from '../engine/substances'
import { useT } from '../i18n'
import { useLabStore } from '../store/useLabStore'
import { displaySubstance } from './useLab'

type Drop = (id: string) => void
type Ghost = { id: string; x: number; y: number }

const dropTargets = new Map<Element, Drop>()
const useGhost = create<{ ghost: Ghost | null }>(() => ({ ghost: null }))
let activePointer: number | null = null

function targetAt(x: number, y: number) {
  let element = document.elementFromPoint(x, y)

  while (element) {
    const drop = dropTargets.get(element)
    if (drop) return drop
    element = element.parentElement
  }
}

function clickToAdd(id: string) {
  dropTargets.values().next().value?.(id)
}

export function useDraggableSubstance(id: string) {
  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (!event.isPrimary || event.button !== 0 || activePointer !== null) return

    const { clientX: startX, clientY: startY, pointerId, currentTarget: source } = event
    const listeners = new AbortController()
    const options = { signal: listeners.signal }
    let dragging = false
    activePointer = pointerId

    function crossedThreshold(x: number, y: number) {
      return Math.hypot(x - startX, y - startY) >= 6
    }

    function cancel() {
      listeners.abort()
      activePointer = null
      if (source.hasPointerCapture?.(pointerId)) source.releasePointerCapture(pointerId)
      if (dragging) useGhost.setState({ ghost: null })
    }

    window.addEventListener('pointermove', (move) => {
      if (move.pointerId !== pointerId) return
      const { clientX: x, clientY: y } = move
      dragging ||= crossedThreshold(x, y)
      if (dragging) useGhost.setState({ ghost: { id, x, y } })
    }, options)

    window.addEventListener('pointerup', (up) => {
      if (up.pointerId !== pointerId) return
      const { clientX: x, clientY: y } = up
      const drop = dragging || crossedThreshold(x, y) ? targetAt(x, y) : clickToAdd
      cancel()
      drop?.(id)
    }, options)

    function cancelPointer(pointer: globalThis.PointerEvent) {
      if (pointer.pointerId === pointerId) cancel()
    }

    window.addEventListener('pointercancel', cancelPointer, options)
    source.addEventListener('lostpointercapture', cancelPointer, options)
    window.addEventListener('blur', cancel, options)
    window.addEventListener('keydown', (key) => {
      if (key.key !== 'Escape') return
      key.preventDefault()
      cancel()
    }, options)
    source.setPointerCapture?.(pointerId)
  }

  function onClick(event: MouseEvent<HTMLElement>) {
    if (event.detail === 0) clickToAdd(id)
  }

  return { onPointerDown, onClick, style: { touchAction: 'none', userSelect: 'none' } as const }
}

export function useDropTarget(onDrop: Drop) {
  const ref = useCallback((element: HTMLElement | null) => {
    if (!element) return
    dropTargets.set(element, onDrop)
    return () => {
      dropTargets.delete(element)
    }
  }, [onDrop])

  return { ref }
}

export function DragLayer() {
  const ghost = useGhost((state) => state.ghost)
  const language = useLabStore((state) => state.language)
  const t = useT()
  if (!ghost) return null

  const substance = resolveSubstance(ghost.id)
  if (!substance) return null

  const { name, formattedFormula } = displaySubstance(substance, language)
  return createPortal(createElement('div', {
    'aria-hidden': true,
    className: 'pointer-events-none fixed z-50 border bg-white px-2 text-black',
    style: { left: ghost.x + 12, top: ghost.y + 12 },
  }, t('catalog.substanceLabel', { name, formula: formattedFormula })), document.body)
}
