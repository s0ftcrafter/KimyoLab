import { useLabStore } from '../store/useLabStore'
import type { LocalizedText } from '../types/chemistry'
import ru from './ru.json'
import uz from './uz.json'

export type Lang = 'ru' | 'uz'

type Dictionary = { [key: string]: string | Dictionary }
type Params = Record<string, string | number>

const dictionaries: Record<Lang, Dictionary> = { ru, uz }

function lookup(lang: Lang, key: string) {
  const value = key.split('.').reduce<string | Dictionary | undefined>(
    (entry, segment) =>
      typeof entry === 'object' && Object.hasOwn(entry, segment) ? entry[segment] : undefined,
    dictionaries[lang],
  )

  if (typeof value === 'string') return value
  if (import.meta.env.DEV) console.warn(`[i18n] Missing ${lang} translation for "${key}"`)
}

export function translate(lang: Lang, key: string, params?: Params): string {
  const template = lookup(lang, key) ?? (lang === 'uz' ? lookup('ru', key) : undefined)
  if (template === undefined) return key
  if (!params) return template

  return template.replace(/\{([^{}]+)\}/g, (placeholder, name: string) =>
    Object.hasOwn(params, name) ? String(params[name]) : placeholder,
  )
}

export function useT() {
  const language = useLabStore((state) => state.language)
  return (key: string, params?: Params) => translate(language, key, params)
}

export function localized(text: LocalizedText, lang: Lang): string {
  return lang === 'uz' && text.uz.trim() ? text.uz : text.ru
}
