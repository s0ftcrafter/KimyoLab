import { useT } from '../../i18n'

export function Catalog() {
  const t = useT()
  return <div>{t('catalog.tabs.compounds')}</div>
}
