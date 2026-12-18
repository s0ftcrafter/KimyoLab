import { localized } from '../../i18n'
import { Icon } from './Icon'
import type { Lab } from './ui'

export function TeacherPanel({ lab }: { lab: Lab }) {
  const { result, flask, language, t } = lab
  const waiting = flask.length < 2 && (!result || result.source === 'none')
  const verified = result?.source === 'curated'
  const predicted = result?.source === 'rules'
  const description = result && !waiting ? localized(result.description, language) : ''
  const headline = waiting ? t(flask.length === 0 ? 'b.waiting' : 'b.waitingNext')
    : result?.equation ?? (result?.type ? t('b.observationOnly') : t('teacher.noReaction'))
  const observation = waiting ? t(flask.length === 0 ? 'b.startHint' : 'b.nextHint')
    : description === headline ? '' : description

  return (
    <section className="b-teacher" aria-labelledby="b-teacher-title">
      <header className="b-teacher-header">
        <h2 id="b-teacher-title"><Icon name="note" />{t('teacher.title')}</h2>
        {result?.type && <span className="b-reaction-type">{t(`reaction.types.${result.type}`)}</span>}
        {(verified || predicted) && (
          <span className={`b-source ${verified ? 'b-verified' : 'b-predicted'}`}>
            {verified && <Icon name="check" />}
            {t(verified ? 'teacher.verified' : 'teacher.predicted')}
          </span>
        )}
      </header>
      <dl className="b-result-list" aria-live="polite" aria-atomic="true" tabIndex={0}>
        <div>
          <dt className="sr-only">{t(result?.equation ? 'teacher.equation' : 'b.result')}</dt>
          <dd className={result?.equation ? 'b-equation' : 'b-result-heading'}>{headline}</dd>
        </div>
        {observation && (
          <div className="b-observation">
            <dt className="sr-only">{t('teacher.observation')}</dt>
            <dd>{observation}</dd>
          </div>
        )}
      </dl>
    </section>
  )
}
