import { useT } from '../../i18n'

export function PeriodicTable() {
  const t = useT()
  return <div>{t('catalog.tabs.elements')}</div>
}
