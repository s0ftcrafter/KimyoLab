import { Fragment } from 'react'
import { formatFormula, type Effect, type ReactionResult } from '../../engine'
import type { useT } from '../../i18n'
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

export function Equation({ equation, precipitate }: { equation: string; precipitate?: string }) {
  const parts = equation.split(/ (\+|(?:—[^→⇌]+)?[→⇌]) /)

  return (
    <span className="a-equation">
      {parts.map((part, index) => {
        if (index % 2 === 1) return <Fragment key={index}>{' '}<span className={part === '+' ? undefined : 'a-equation-arrow'}>{part}</span>{' '}</Fragment>
        return <span className="a-equation-term" key={index}>{part.split(/([↓↑])/).map((token, i) =>
          token === '↓' || token === '↑'
            ? <span key={i} style={{ color: token === '↓' ? precipitate ?? '#fff' : '#fff' }}>{token}</span>
            : token,
        )}</span>
      })}
    </span>
  )
}

export function ReactionEffect({ effect, result, t, compact }: {
  effect: Effect
  result: ReactionResult
  t: ReturnType<typeof useT>
  compact?: boolean
}) {
  const name = t(effectKeys[effect.kind])
  const label = effect.kind === 'gas' ? t('a.gasEffect', { label: name, formula: formatFormula(effect.gas) }) : name

  return (
    <>
      <span className="a-effect-icon" data-kind={effect.kind} style={{ color: effectColor(effect, result) }}
        role={compact ? 'img' : undefined} aria-label={compact ? label : undefined} title={compact ? label : undefined}
        aria-hidden={compact ? undefined : true} />
      {!compact && label}
    </>
  )
}
