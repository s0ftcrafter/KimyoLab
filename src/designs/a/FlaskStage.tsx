import { useMemo } from 'react'
import { resolveSubstance } from '../../engine/substances'
import { useDropTarget } from '../../lab/dnd'
import type { useLab } from '../../lab/useLab'
import { MAX_FLASK_SUBSTANCES } from '../../store/useLabStore'
import { Flask } from './Flask'
import { prepareScene } from './effects/scene'

export function FlaskStage({ lab, onDrop, dragOver, simplified, compact, tabbed }: {
  lab: ReturnType<typeof useLab>
  onDrop: (id: string) => void
  dragOver: boolean
  simplified: boolean
  compact: boolean
  tabbed: boolean
}) {
  const { flask, result, reactionKey, remove, clear, t } = lab
  const drop = useDropTarget(onDrop)
  const ids = flask.map(({ id }) => id).join(',')
  const scene = useMemo(() => prepareScene(ids.split(',').map(resolveSubstance).filter((substance) => substance !== null), result), [ids, result])

  return (
    <section className="a-panel a-stage" {...drop} tabIndex={0} data-drag-over={dragOver} aria-label={t('flask.title')}
      onKeyDown={(event) => {
        if (event.key !== 'Delete' && event.key !== 'Backspace') return
        event.preventDefault()
        clear()
      }}>
      <div className="a-vessel-space">
        <Flask scene={scene} reactionKey={reactionKey} simplified={simplified} compact={compact} />
        {dragOver && <p className="a-release-hint" role="status">{t('a.releaseHint')}</p>}
      </div>
      <div className="a-flask-controls" data-count={flask.length}>
        {flask.length === 0 ? (
          <p className="a-empty-hint">
            <svg viewBox="0 0 24 42" width="24" height="42" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M12 40V5" strokeDasharray="3 4" /><path d="m5 12 7-7 7 7" />
            </svg>
            {t(tabbed ? 'a.tabbedFlaskHint' : compact ? 'a.tapToAdd' : 'flask.hint')}
          </p>
        ) : (
          <ul className="a-contents" aria-label={t('a.contents')}>
            {flask.map(({ id, formattedFormula, name }) => (
              <li key={id} className="a-flask-chip" title={name} aria-label={name}>
                <strong>{formattedFormula}</strong>
                <button type="button" className="a-button a-close" aria-label={t('flask.remove', { name })} onClick={() => remove(id)}>
                  {t('a.closeMark')}
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="a-button a-clear" onClick={clear} disabled={!flask.length}>{t('a.clear')}</button>
      </div>
      <span className="sr-only" role="status">{flask.length === MAX_FLASK_SUBSTANCES ? t('flask.maxSubstances', { max: MAX_FLASK_SUBSTANCES }) : ''}</span>
    </section>
  )
}
