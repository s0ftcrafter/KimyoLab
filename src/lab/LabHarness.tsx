import { useEffect, useState } from 'react'
import { localized, useT } from '../i18n'
import { MAX_FLASK_SUBSTANCES } from '../store/useLabStore'
import { searchSubstances } from './catalog'
import { DragLayer, useDraggableSubstance, useDropTarget } from './dnd'
import { useFullscreen } from './fullscreen'
import { displaySubstance, useLab } from './useLab'

const languages = ['ru', 'uz'] as const
const buttonClass = 'border px-2'

function SubstanceButton({ id, name, formula }: { id: string; name: string; formula: string }) {
  const t = useT()
  const draggable = useDraggableSubstance(id)
  return (
    <button type="button" className={buttonClass} {...draggable}>
      {t('catalog.substanceLabel', { name, formula })}
    </button>
  )
}

export function LabHarness() {
  const {
    flask, result, reactionKey, add, remove, clear, select, selected, language, setLanguage,
    t, simplified, toggleSimplified,
  } = useLab()
  const [query, setQuery] = useState('')
  const dropTarget = useDropTarget(add)
  const { supported, isFullscreen, toggle } = useFullscreen()
  const results = searchSubstances(query, language).slice(0, 20)

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <main className="space-y-4 p-4 pb-12">
      <h1>{t('app.title')}</h1>
      <div className="flex flex-wrap gap-2">
        <div role="group" aria-label={t('settings.language')} className="flex gap-1">
          {languages.map((option) => (
            <button key={option} type="button" lang={option} className={buttonClass}
              aria-pressed={language === option} onClick={() => setLanguage(option)}>
              {t(`settings.languages.${option}`)}
            </button>
          ))}
        </div>
        {supported && <button type="button" className={buttonClass} aria-pressed={isFullscreen} onClick={toggle}>
          {t('settings.fullscreen')}
        </button>}
        <label className="flex items-center gap-1">
          <input type="checkbox" checked={simplified} onChange={toggleSimplified} />
          {t('settings.simplifiedAnimations')}
        </label>
      </div>

      <div className="grid items-start gap-4 sm:grid-cols-2">
        <section className="space-y-2">
          <input type="search" className="w-full border px-2" value={query}
            aria-label={t('catalog.searchPlaceholder')} placeholder={t('catalog.searchPlaceholder')}
            onChange={(event) => setQuery(event.target.value)} />
          <p>{t('catalog.dragHint')}</p>
          {results.length === 0 ? <p>{t('catalog.searchNoResults', { query })}</p> : (
            <ul className="max-h-[40dvh] space-y-1 overflow-y-auto sm:max-h-none">
              {results.map((entry) => {
                const { id, name, formattedFormula } = displaySubstance(entry, language)
                return (
                  <li key={id}>
                    <SubstanceButton id={id} name={name} formula={formattedFormula} />
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="space-y-2">
          <div className="min-h-32 space-y-2 border p-2" {...dropTarget}>
            <h2>{t('flask.title')}</h2>
            {flask.length === 0 && <p>{t('flask.empty')}</p>}
            <ul className="space-y-1">
              {flask.map(({ id, name, formattedFormula }) => (
                <li key={id} className="flex flex-wrap gap-1">
                  <button type="button" className={buttonClass} onClick={() => select(id)}>
                    {t('catalog.substanceLabel', { name, formula: formattedFormula })}
                  </button>
                  <button type="button" className={buttonClass} onClick={() => remove(id)}>
                    {t('flask.remove', { name })}
                  </button>
                </li>
              ))}
            </ul>
            {flask.length >= MAX_FLASK_SUBSTANCES && <p>{t('flask.maxSubstances', { max: MAX_FLASK_SUBSTANCES })}</p>}
            <button type="button" className={buttonClass} onClick={clear}>{t('flask.clear')}</button>
          </div>

          {selected && (
            <section>
              <h2>{t('info.title')}</h2>
              <dl>
                <dt>{t('info.name')}</dt><dd>{selected.name}</dd>
                <dt>{t('info.formula')}</dt><dd>{selected.formattedFormula}</dd>
                <dt>{t('info.state')}</dt><dd>{t(`states.${selected.state}`)}</dd>
                <dt>{t('info.color')}</dt><dd>{selected.color}</dd>
              </dl>
              <button type="button" className={buttonClass} onClick={() => select(null)}>{t('info.close')}</button>
            </section>
          )}

          <div aria-live="polite">
            {result && (
              <div key={reactionKey}>
                {result.equation && <><h2>{t('teacher.equation')}</h2><p>{result.equation}</p></>}
                <p>{localized(result.description, language)}</p>
              </div>
            )}
          </div>
        </section>
      </div>
      <DragLayer />
    </main>
  )
}
