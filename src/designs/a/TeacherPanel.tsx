import type { ReactionResult } from '../../engine'
import { localized, type Lang, type useT } from '../../i18n'
import { Equation, ReactionEffect } from './ReactionDetails'

export function TeacherPanel({ t, language, result, reactionKey, count, phone, hidden }: {
  t: ReturnType<typeof useT>
  language: Lang
  result: ReactionResult | null
  reactionKey: number
  count: number
  phone?: boolean
  hidden?: boolean
}) {
  const precipitate = result?.effects.find((effect) => effect.kind === 'precipitate')?.color

  return (
    <aside id={phone ? 'a-view-equation' : undefined} className="a-panel a-teacher" hidden={hidden} role={phone ? 'tabpanel' : undefined}
      aria-labelledby={phone ? 'a-view-tab-equation' : undefined} aria-label={phone ? undefined : t('teacher.title')}
      tabIndex={phone ? 0 : undefined} aria-live="polite">
      <h2>{t('teacher.equation')}</h2>
      {!count && (
        <ol className="a-teacher-steps">
          {(['choose', 'add', 'watch'] as const).map((step, index) => (
            <li key={step}><span aria-hidden="true">{t('a.stepNumber', { number: index + 1 })}</span>{t(`a.steps.${step}`)}</li>
          ))}
        </ol>
      )}
      {count > 0 && result?.source === 'none' && <p className="a-teacher-message">{localized(result.description, language)}</p>}
      {count > 0 && !result && <p className="a-teacher-message">{t('a.waiting')}</p>}
      {result && result.source !== 'none' && (
        <div className="a-teacher-result">
          {result.equation && <Equation key={reactionKey} equation={result.equation} precipitate={precipitate} />}
          <div className="a-result-meta">
            {result.type && <span className="a-reaction-type">{t(`reaction.types.${result.type}`)}</span>}
            <span className={result.source === 'curated' ? 'a-verified' : 'a-predicted'}>
              {result.source === 'curated' ? t('a.verified', { label: t('teacher.verified') }) : t('a.predicted', { label: t('teacher.predicted') })}
            </span>
          </div>
          <div className="a-observation">
            <h3>{t('teacher.observation')}</h3>
            <p>{localized(result.description, language)}</p>
          </div>
          {!!result.effects.length && <ul className="a-observations" aria-label={t('a.effectList')}>
            {result.effects.map((effect, index) => (
              <li key={`${effect.kind}-${index}`}>
                <ReactionEffect effect={effect} result={result} t={t} />
              </li>
            ))}
          </ul>}
        </div>
      )}
    </aside>
  )
}
