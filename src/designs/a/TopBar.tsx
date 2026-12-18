import { useId, useRef, type Ref } from 'react'
import type { Lang, useT } from '../../i18n'
import { useFullscreen } from '../../lab/fullscreen'
import { ReactionsIcon } from './ReactionsIcon'

interface Props {
  t: ReturnType<typeof useT>
  language: Lang
  setLanguage: (language: Lang) => void
  simplified: boolean
  compact: boolean
  toggleMotion: () => void
  instructionsButton: Ref<HTMLButtonElement>
  openInstructions: () => void
  reactionsButton: Ref<HTMLButtonElement>
  openReactions: () => void
}

export function TopBar({
  t, language, setLanguage, simplified, compact, toggleMotion, instructionsButton, openInstructions, reactionsButton, openReactions,
}: Props) {
  const { supported, isFullscreen, toggle } = useFullscreen()
  const menuId = useId()
  const menu = useRef<HTMLDivElement>(null)
  const fullscreenLabel = t(isFullscreen ? 'a.exitFullscreen' : 'settings.fullscreen')
  const motionLabel = t('settings.simplifiedAnimations')
  const helpButton = (
    <button className="a-button" type="button" aria-haspopup="dialog" ref={compact ? undefined : instructionsButton}
      onClick={() => { menu.current?.hidePopover(); openInstructions() }}>
      <span className="a-help-symbol" aria-hidden="true">{t('instructions.mark')}</span>
      {t('instructions.title')}
    </button>
  )
  const motionButton = (
    <button className="a-button a-motion-switch" type="button" role="switch" aria-checked={simplified}
      onClick={toggleMotion}>
      <span className="a-switch-track" aria-hidden="true" />
      {motionLabel}
    </button>
  )
  const fullscreenButton = supported && (
    <button className="a-button a-fullscreen" type="button" onClick={toggle} aria-pressed={isFullscreen}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={isFullscreen ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'} />
      </svg>
      {fullscreenLabel}
    </button>
  )
  const languages = (
    <div className="a-language" role="group" aria-label={t('settings.language')}>
      {(['ru', 'uz'] as const).map((lang) => (
        <button key={lang} className="a-button" type="button" lang={lang} aria-pressed={language === lang} onClick={() => setLanguage(lang)}>
          {t(`settings.languages.${lang}`)}
        </button>
      ))}
    </div>
  )

  return (
    <header className="a-top a-panel">
      <h1 className="a-wordmark">{t('a.brandStart')}<span>{t('a.brandEnd')}</span></h1>
      <div className="a-top-controls">
        {!compact && helpButton}
        <button className="a-button" type="button" aria-haspopup="dialog" aria-label={t('reactionsLibrary.title')}
          title={compact ? t('reactionsLibrary.title') : undefined} ref={reactionsButton} onClick={openReactions}>
          <ReactionsIcon />
          {!compact && t('reactionsLibrary.title')}
        </button>
        {compact ? (
          <>
            <button className="a-button a-more" type="button" popoverTarget={menuId} aria-label={t('a.moreSettings')} ref={instructionsButton}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
              </svg>
            </button>
            <div id={menuId} ref={menu} className="a-panel a-more-settings" popover="auto" role="group" aria-label={t('a.moreSettings')}>
              {helpButton}
              {languages}
              {motionButton}
              {fullscreenButton}
            </div>
          </>
        ) : <>{motionButton}{languages}{fullscreenButton}</>}
      </div>
    </header>
  )
}
