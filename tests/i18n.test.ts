import { expect, test, vi } from 'vitest'
import { localized, translate } from '../src/i18n'
import ru from '../src/i18n/ru.json'
import uz from '../src/i18n/uz.json'

type Dictionary = { [key: string]: string | Dictionary }

function entries(dictionary: Dictionary, prefix = ''): [string, string | Dictionary][] {
  return Object.entries(dictionary).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    const entry: [string, string | Dictionary] = [path, value]
    return typeof value === 'string' ? [entry] : [entry, ...entries(value, path)]
  })
}

test('Russian and Uzbek dictionaries have identical deep keys and non-empty strings', () => {
  const russian = entries(ru)
  const uzbek = entries(uz)

  expect(new Set(russian.map(([key]) => key))).toEqual(new Set(uzbek.map(([key]) => key)))

  for (const [key, value] of [...russian, ...uzbek]) {
    if (typeof value === 'string') expect(value, key).toMatch(/\S/)
  }
})

test('resolves dotted keys in the selected language', () => {
  expect(translate('ru', 'catalog.filters.acids')).toBe('Кислоты')
  expect(translate('uz', 'catalog.filters.acids')).toBe('Kislotalar')
})

test('tries Russian for a missing Uzbek translation and returns the key when both are missing', () => {
  const acids = uz.catalog.filters.acids
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  Reflect.deleteProperty(uz.catalog.filters, 'acids')

  try {
    expect(translate('uz', 'catalog.filters.acids')).toBe('Кислоты')
    expect(warn).toHaveBeenCalledWith('[i18n] Missing uz translation for "catalog.filters.acids"')

    expect(translate('uz', 'catalog.missing')).toBe('catalog.missing')
    expect(warn).toHaveBeenCalledWith('[i18n] Missing uz translation for "catalog.missing"')
    expect(warn).toHaveBeenCalledWith('[i18n] Missing ru translation for "catalog.missing"')
  } finally {
    uz.catalog.filters.acids = acids
    warn.mockRestore()
  }
})

test('interpolates named parameters and preserves placeholders without a value', () => {
  expect(translate('ru', 'catalog.searchNoResults', { query: 'NaCl' })).toBe(
    'По запросу «NaCl» ничего не найдено',
  )
  expect(translate('uz', 'catalog.searchNoResults', { query: 0 })).toBe(
    "'0' bo'yicha hech narsa topilmadi",
  )
  expect(translate('uz', 'catalog.searchNoResults', {})).toContain('{query}')
})

test('uses the Russian data name when the Uzbek name is empty', () => {
  expect(localized({ ru: 'Вода', uz: 'Suv' }, 'uz')).toBe('Suv')
  expect(localized({ ru: 'Вода', uz: 'Suv' }, 'ru')).toBe('Вода')
  expect(localized({ ru: 'Вода', uz: '' }, 'uz')).toBe('Вода')
  expect(localized({ ru: 'Вода', uz: '  ' }, 'uz')).toBe('Вода')
})
