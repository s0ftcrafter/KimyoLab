import { useCallback, useMemo } from 'react'
import { resolveSubstance } from '../../engine'
import { useDropTarget } from '../../lab/dnd'
import { MAX_FLASK_SUBSTANCES } from '../../store/useLabStore'
import { FlaskCanvas } from './FlaskCanvas'
import { Icon } from './Icon'
import { prepareScene } from './effects/scene'
import type { Lab } from './ui'

export function FlaskBench({ lab }: { lab: Lab }) {
  const { flask, result, reactionKey, simplified, add, remove, clear, select, t } = lab
  const ids = flask.map(({ id }) => id).join(',')
  const scene = useMemo(() => prepareScene(ids.split(',').map(resolveSubstance).filter((substance) => substance !== null), result, reactionKey), [ids, result, reactionKey])
  const drop = useDropTarget(useCallback((id: string) => {
    select(id)
    add(id)
  }, [add, select]))
  const full = flask.length >= MAX_FLASK_SUBSTANCES

  return (
    <section className="b-bench" aria-labelledby="b-flask-title">
      <div className="b-stage" {...drop}>
        <header className="b-stage-header">
          <h2 id="b-flask-title"><Icon name="target" />{t('flask.title')}</h2>
          <span className="b-occupancy" aria-label={t('b.flaskCount', { count: flask.length, max: MAX_FLASK_SUBSTANCES })}>
            {t('b.occupancy', { count: flask.length, max: MAX_FLASK_SUBSTANCES })}
          </span>
        </header>
        <div className="b-vessel"><FlaskCanvas scene={scene} simplified={simplified} /></div>
        <p className="b-drop-hint" role="status">
          {full ? t('b.flaskFull', { max: MAX_FLASK_SUBSTANCES }) : t('b.dropHint')}
        </p>
      </div>
      <div className="b-contents">
        <header className="b-contents-header">
          <h3>{t('b.contents')}</h3>
          <button type="button" className="b-button" onClick={clear} disabled={flask.length === 0}>
            <Icon name="clear" />{t('flask.clear')}
          </button>
        </header>
        {flask.length === 0 ? <p className="b-empty-contents">{t('flask.empty')}</p> : (
          <ul className="b-contents-list" aria-label={t('b.contents')}>
            {flask.map(({ id, name, color, formattedFormula }) => (
              <li key={id}>
                <span className="b-content-color" style={{ backgroundColor: color }} aria-hidden="true" />
                <div><strong>{formattedFormula}</strong><span>{name}</span></div>
                <button type="button" className="b-button" aria-label={t('flask.remove', { name })}
                  title={t('flask.remove', { name })} onClick={() => remove(id)}>
                  <Icon name="close" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
