import { useEffect } from 'react'
import { useT, type Lang } from '../../i18n'
import { useLabStore } from '../../store/useLabStore'

const languages: Lang[] = ['ru', 'uz']

export function LanguageSwitch() {
  const language = useLabStore((state) => state.language)
  const setLanguage = useLabStore((state) => state.setLanguage)
  const t = useT()

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <div className="flex gap-2" role="group" aria-label={t('settings.language')}>
      {languages.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-pressed={language === option}
          className="min-h-12 min-w-12 rounded border border-slate-600 px-3 text-lg font-semibold aria-pressed:bg-slate-50 aria-pressed:text-slate-950"
          onClick={() => setLanguage(option)}
        >
          {option.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
