import { Fragment } from 'react'
import { formatFormula } from '../../engine'
import type { Effect, ReactionResult } from '../../engine/types'
import { localized, type Lang, type useT } from '../../i18n'
import { flameColor, smokeColor } from './effects/palette'

const effectKeys = {
  gas: 'a.effects.gasRelease', precipitate: 'reaction.effects.precipitate', color: 'reaction.effects.colorChange',
  smoke: 'reaction.effects.smoke', glow: 'reaction.effects.glow', heat: 'reaction.effects.heating',
  dissolve: 'a.effects.dissolve', deposit: 'a.effects.deposit', flame: 'a.effects.flame', vigorous: 'a.effects.vigorous',
}

function effectColor(effect: Effect, result: ReactionResult) {
  switch (effect.kind) {
    case 'gas': return effect.color ?? '#fff'
    case 'precipitate':
    case 'deposit': return effect.color
    case 'color': return effect.to
    case 'smoke': return smokeColor(result)
    case 'flame': return flameColor(result)
    case 'glow':
    case 'heat': return '#ffb057'
    default: return undefined
  }
}

function Equation({ equation, precipitate }: { equation: string; precipitate?: string }) {
  const parts = equation.split(/ (\+|(?:—[^→⇌]+)?[→⇌]) /)

  return (
    <p className="a-equation">
      {parts.map((part, index) => {
        if (index % 2 === 1) return <Fragment key={index}>{' '}<span className={part === '+' ? undefined : 'a-equation-arrow'}>{part}</span>{' '}</Fragment>
        return <span className="a-equation-term" key={index}>{part.split(/([↓↑])/).map((token, i) =>
          token === '↓' || token === '↑'
            ? <span key={i} style={{ color: token === '↓' ? precipitate ?? '#fff' : '#fff' }}>{token}</span>
            : token,
        )}</span>
      })}
    </p>
  )
}

export function TeacherPanel({ t, language, result, reactionKey, count }: {
  t: ReturnType<typeof useT>
  language: Lang
  result: ReactionResult | null
  reactionKey: number
  count: number
}) {
  const precipitate = result?.effects.find((effect) => effect.kind === 'precipitate')?.color

  return (
    <aside className="a-panel a-teacher" aria-label={t('teacher.title')} aria-live="polite">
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
                <span className="a-effect-icon" data-kind={effect.kind} style={{ color: effectColor(effect, result) }} aria-hidden="true" />
                {effect.kind === 'gas' ? t('a.gasEffect', { label: t(effectKeys.gas), formula: formatFormula(effect.gas) }) : t(effectKeys[effect.kind])}
              </li>
            ))}
          </ul>}
        </div>
      )}
    </aside>
  )
}
