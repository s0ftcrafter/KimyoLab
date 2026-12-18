import { useEffect, useRef, type RefObject } from 'react'
import type { useT } from '../../i18n'
import { MAX_FLASK_SUBSTANCES } from '../../store/useLabStore'
import { markInstructionsSeen } from './instructions-visit'

const sections = ['add', 'catalog', 'flask', 'teacher', 'badges', 'settings', 'noReaction'] as const

export function Instructions({ t, close, returnFocus }: {
  t: ReturnType<typeof useT>
  close: () => void
  returnFocus: RefObject<HTMLButtonElement | null>
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)
  const content = useRef<HTMLOListElement>(null)

  useEffect(() => {
    const modal = dialog.current!
    const trigger = returnFocus.current
    modal.showModal()
    closeButton.current?.focus()
    markInstructionsSeen()
    return () => {
      modal.close()
      trigger?.focus()
    }
  }, [returnFocus])

  const illustrations = {
    add: (
      <>
        <span className="a-element-cell" data-category="transition-metal"><span className="a-symbol">{t('instructions.element')}</span></span>
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h17m-6-6 6 6-6 6" />
        </svg>
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M9 3h6m-5 0v7L4 19a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3M7 15h10" />
        </svg>
      </>
    ),
    catalog: (
      <span className="a-instructions-sample">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="10" cy="10" r="6" /><path d="m14.5 14.5 6 6" />
        </svg>
        {t('catalog.filters.salts')}
      </span>
    ),
    flask: <span className="a-instructions-sample">{t('a.clear')}</span>,
    teacher: <span className="a-equation-arrow">{t('instructions.equation')}</span>,
    badges: <><span className="a-verified">{t('a.verified', { label: '' }).trim()}</span><span className="a-predicted">{t('a.predicted', { label: '' }).trim()}</span></>,
    settings: <><span className="a-instructions-sample">{t('settings.languages.ru')} / {t('settings.languages.uz')}</span><span className="a-switch-track" /></>,
    noReaction: <span className="a-help-symbol">{t('instructions.mark')}</span>,
  }

  return (
    <dialog ref={dialog} className="a-instructions" aria-labelledby="a-instructions-title"
      onCancel={(event) => { event.preventDefault(); close() }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return
        const bounds = event.currentTarget.getBoundingClientRect()
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
      }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        event.preventDefault()
        if (event.target === closeButton.current) content.current?.focus()
        else closeButton.current?.focus()
      }}>
      <header className="a-instructions-header">
        <h2 id="a-instructions-title">{t('instructions.title')}</h2>
        <button ref={closeButton} className="a-button" type="button" aria-label={t('info.close')} onClick={close}>
          {t('instructions.closeMark')}
        </button>
      </header>
      <ol ref={content} className="a-instructions-list" tabIndex={0} aria-label={t('instructions.title')}>
        {sections.map((section, index) => (
          <li key={section}>
            <span className="a-instructions-number" aria-hidden="true">{t('a.stepNumber', { number: index + 1 })}</span>
            <div>
              <h3>{t(`instructions.sections.${section}.title`)}</h3>
              <p>{t(`instructions.sections.${section}.body`, { max: MAX_FLASK_SUBSTANCES })}</p>
            </div>
            <div className="a-instructions-illustration" aria-hidden="true">{illustrations[section]}</div>
          </li>
        ))}
      </ol>
    </dialog>
  )
}
