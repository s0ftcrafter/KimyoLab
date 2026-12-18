import { useT } from '../../i18n'

export function Flask() {
  const t = useT()
  return <div>{t('flask.title')}</div>
}
