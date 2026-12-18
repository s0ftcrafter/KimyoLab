import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { react } from '../src/engine'

const storage = new Map<string, string>()
let store: typeof import('../src/store/useLabStore').useLabStore

beforeAll(async () => {
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    },
  })
  store = (await import('../src/store/useLabStore')).useLabStore
})

beforeEach(() => {
  store.setState(store.getInitialState(), true)
  storage.clear()
})

afterAll(() => vi.unstubAllGlobals())

test('adds up to four valid substances in order and ignores duplicates', () => {
  const { addToFlask } = store.getState()
  addToFlask('not-in-the-catalog')
  expect(store.getState().flask).toEqual([])

  for (const id of ['H', 'He', 'H', 'Ne', 'Ar', 'Kr']) addToFlask(id)

  expect(store.getState().flask).toEqual(['H', 'He', 'Ne', 'Ar'])
  expect(store.getState().reactionKey).toBe(4)
})

test('stores each mixture result and increments the key when a reaction is evaluated', () => {
  const { addToFlask } = store.getState()
  addToFlask('hcl')
  expect(store.getState().lastResult?.source).toBe('none')
  const firstKey = store.getState().reactionKey

  addToFlask('naoh')
  expect(store.getState().lastResult).toEqual(react(['hcl', 'naoh']))
  expect(store.getState().lastResult?.type).toBe('neutralization')
  expect(store.getState().reactionKey).toBe(firstKey + 1)

  addToFlask('naoh')
  expect(store.getState().reactionKey).toBe(firstKey + 1)
})

test('removes substances in place and refreshes or resets the result', () => {
  const { addToFlask, removeFromFlask, clearFlask } = store.getState()
  for (const id of ['hcl', 'naoh', 'He']) addToFlask(id)
  const key = store.getState().reactionKey

  removeFromFlask('h2o')
  expect(store.getState().reactionKey).toBe(key)
  removeFromFlask('naoh')
  expect(store.getState().flask).toEqual(['hcl', 'He'])
  expect(store.getState().lastResult?.source).toBe('none')
  expect(store.getState().reactionKey).toBe(key + 1)

  clearFlask()
  expect(store.getState().flask).toEqual([])
  expect(store.getState().lastResult).toBeNull()
  expect(store.getState().reactionKey).toBe(key + 1)

  addToFlask('He')
  removeFromFlask('He')
  expect(store.getState().flask).toEqual([])
  expect(store.getState().lastResult).toBeNull()
})

test('changes and clears the selection and persists only the preferences', async () => {
  const { setLanguage, toggleSimplified, addToFlask, selectSubstance } = store.getState()
  selectSubstance('Fe')
  expect(store.getState().selectedSubstance).toBe('Fe')
  selectSubstance(null)
  expect(store.getState().selectedSubstance).toBeNull()

  setLanguage('uz')
  toggleSimplified()
  selectSubstance('naoh')
  addToFlask('naoh')

  const key = 'kimyolab-preferences'
  const saved = storage.get(key)!
  expect(JSON.parse(saved).state).toEqual({ language: 'uz', simplifiedAnimations: true })
  store.setState(store.getInitialState(), true)
  storage.set(key, saved)
  await store.persist.rehydrate()

  expect(store.getState()).toMatchObject({
    language: 'uz', simplifiedAnimations: true, flask: [], selectedSubstance: null, lastResult: null, reactionKey: 0,
  })
})
