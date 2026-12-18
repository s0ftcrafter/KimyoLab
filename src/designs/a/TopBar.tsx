import { useId, type Ref } from 'react'
import type { Lang, useT } from '../../i18n'
import { useFullscreen } from '../../lab/fullscreen'
import { ReactionsIcon } from './ReactionsIcon'

interface Props {
  t: ReturnType<typeof useT>
  language: Lang
  setLanguage: (language: Lang) => void
  simplified: boolean
  phone: boolean
  compact: boolean
  toggleMotion: () => void
  instructionsButton: Ref<HTMLButtonElement>
  openInstructions: () => void
  reactionsButton: Ref<HTMLButtonElement>
  openReactions: () => void
}

export function TopBar({
  t, language, setLanguage, simplified, phone, compact, toggleMotion, instructionsButton, openInstructions, reactionsButton, openReactions,
}: Props) {
  const { isFullscreen, toggle } = useFullscreen()
  const menuId = useId()
  const fullscreenLabel = t(isFullscreen ? 'a.exitFullscreen' : 'settings.fullscreen')
  const motionLabel = t('settings.simplifiedAnimations')
  const motionButton = (showLabel: boolean) => (
    <button className="a-button a-motion-switch" type="button" role="switch" aria-checked={simplified}
      aria-label={motionLabel} title={compact && !phone ? motionLabel : undefined} onClick={toggleMotion}>
      <span className="a-switch-track" aria-hidden="true" />
      {showLabel && motionLabel}
    </button>
  )
  const fullscreenButton = (showLabel: boolean) => (
    <button className="a-button a-fullscreen" type="button" onClick={toggle} aria-pressed={isFullscreen}
      aria-label={fullscreenLabel} title={compact && !phone ? fullscreenLabel : undefined}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d={isFullscreen ? 'M3 8h5V3m8 0v5h5M3 16h5v5m8 0v-5h5' : 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6'} />
      </svg>
      {showLabel && fullscreenLabel}
    </button>
  )

  return (
    <header className="a-top a-panel">
      <h1 className="a-wordmark">{t('a.brandStart')}<span>{t('a.brandEnd')}</span></h1>
      <div className="a-top-controls">
        <button className="a-button" type="button" aria-haspopup="dialog" aria-label={t('instructions.title')}
          title={compact && !phone ? t('instructions.title') : undefined} ref={instructionsButton} onClick={openInstructions}>
          <span className="a-help-symbol" aria-hidden="true">{t('instructions.mark')}</span>
          {!compact && t('instructions.title')}
        </button>
        <button className="a-button" type="button" aria-haspopup="dialog" aria-label={t('reactionsLibrary.title')}
          title={compact && !phone ? t('reactionsLibrary.title') : undefined} ref={reactionsButton} onClick={openReactions}>
          <ReactionsIcon />
          {!compact && t('reactionsLibrary.title')}
        </button>
        {!phone && motionButton(!compact)}
        {phone ? (
          <button className="a-button a-language-toggle" type="button"
            aria-label={t('a.changeLanguage', { language: t(`settings.languages.${language === 'ru' ? 'uz' : 'ru'}`) })}
            onClick={() => setLanguage(language === 'ru' ? 'uz' : 'ru')}>
            {t(`settings.languages.${language}`)}
          </button>
        ) : (
          <div className="a-language" role="group" aria-label={t('settings.language')}>
            {(['ru', 'uz'] as const).map((lang) => (
              <button key={lang} className="a-button" type="button" lang={lang} aria-pressed={language === lang} onClick={() => setLanguage(lang)}>
                {t(`settings.languages.${lang}`)}
              </button>
            ))}
          </div>
        )}
        {phone ? (
          <>
            <div className="a-phone-secondary">{motionButton(false)}{fullscreenButton(false)}</div>
            <button className="a-button a-more" type="button" popoverTarget={menuId} aria-label={t('a.moreSettings')}>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
              </svg>
            </button>
            <div id={menuId} className="a-panel a-more-settings" popover="auto" role="group" aria-label={t('a.moreSettings')}>
              {motionButton(true)}
              {fullscreenButton(true)}
            </div>
          </>
        ) : fullscreenButton(!compact)}
      </div>
    </header>
  )
}
