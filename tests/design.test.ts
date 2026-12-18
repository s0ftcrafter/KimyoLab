import { afterEach, expect, test, vi } from 'vitest'
import { getDesign, setDesign } from '../src/lab/design'

afterEach(() => vi.unstubAllGlobals())

test.each([
  ['', 'a'],
  ['?design=a', 'a'],
  ['?design=b', 'b'],
  ['?lesson=1&design=b', 'b'],
  ['?design=B', 'a'],
  ['?design=unknown', 'a'],
  ['?design=', 'a'],
] as const)('selects the design from %s', (search, expected) => {
  expect(getDesign(search)).toBe(expected)
})

test('reads the current location and replaces only the design parameter before reloading', () => {
  const href = 'https://example.test/?lesson=1&design=a#flask'
  const history = { state: { lesson: 1 }, replaceState: vi.fn() }
  const location = { href, search: new URL(href).search, reload: vi.fn() }
  vi.stubGlobal('window', { history, location })

  expect(getDesign()).toBe('a')
  setDesign('b')
  expect(history.replaceState).toHaveBeenCalledWith(history.state, '', new URL('https://example.test/?lesson=1&design=b#flask'))
  expect(location.reload).toHaveBeenCalledOnce()
})
