import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'

export function Modal({ title, closeLabel, closeMark, close, returnFocus, initialFocus, className, children }: {
  title: string
  closeLabel: string
  closeMark: string
  close: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
  initialFocus?: RefObject<HTMLElement | null>
  className?: string
  children: ReactNode
}) {
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const modal = dialog.current!
    const trigger = returnFocus.current
    modal.showModal()
    const focusTarget = initialFocus?.current ?? closeButton.current
    focusTarget?.focus()
    return () => {
      modal.close()
      trigger?.focus()
    }
  }, [initialFocus, returnFocus])

  return (
    <dialog ref={dialog} className={className ? `a-modal ${className}` : 'a-modal'} aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const stops = [...event.currentTarget.querySelectorAll<HTMLElement>('button:enabled, input:enabled, [tabindex="0"]')]
          .filter((element) => element.getClientRects().length)
        const first = stops[0]
        const last = stops.at(-1)
        if (event.target !== (event.shiftKey ? first : last)) return
        event.preventDefault()
        const focusTarget = event.shiftKey ? last : first
        focusTarget?.focus()
      }}>
      <header className="a-modal-header">
        <h2 id={titleId}>{title}</h2>
        <button ref={closeButton} className="a-button" type="button" aria-label={closeLabel} onClick={close}>
          {closeMark}
        </button>
      </header>
      {children}
    </dialog>
  )
}
