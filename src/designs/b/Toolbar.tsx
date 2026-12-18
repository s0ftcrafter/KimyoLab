import { useFullscreen } from '../../lab/fullscreen'
import { Icon } from './Icon'
import type { Lab } from './ui'

export function Toolbar({ lab }: { lab: Lab }) {
  const { isFullscreen, toggle } = useFullscreen()
  const { language, setLanguage, simplified, toggleSimplified, t } = lab
  const fullscreenLabel = t(isFullscreen ? 'b.exitFullscreen' : 'settings.fullscreen')

  return (
    <header className="b-toolbar">
      <div className="b-brand">
        <span className="b-brand-mark"><Icon name="brand" /></span>
        <div>
          <h1>{t('app.title')}</h1>
          <p>{t('b.subtitle')}</p>
        </div>
      </div>
      <div className="b-settings">
        <div className="b-languages" role="group" aria-label={t('settings.language')}>
          {(['ru', 'uz'] as const).map((lang) => (
            <button type="button" key={lang} aria-pressed={lang === language} onClick={() => setLanguage(lang)}>
              {t(`settings.languages.${lang}`)}
            </button>
          ))}
        </div>
        <button type="button" className="b-button b-motion" aria-pressed={simplified} onClick={toggleSimplified}>
          <Icon name="motion" />
          {t('settings.simplifiedAnimations')}
          <span className="b-switch" aria-hidden="true" />
        </button>
        <button type="button" className="b-button b-fullscreen" aria-label={fullscreenLabel} title={fullscreenLabel} onClick={toggle}>
          <Icon name={isFullscreen ? 'exitFullscreen' : 'fullscreen'} />
        </button>
      </div>
    </header>
  )
}
