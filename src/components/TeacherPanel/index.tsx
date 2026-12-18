import { useT } from '../../i18n'

export function TeacherPanel() {
  const t = useT()
  return <div>{t('teacher.title')}</div>
}
