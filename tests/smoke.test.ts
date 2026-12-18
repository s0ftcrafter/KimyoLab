import { afterAll, afterEach, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { react } from '../src/engine'
import { reactionLibrary } from '../src/lab/reactionLibrary'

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
afterEach(() => vi.useRealTimers())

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

test.each(reactionLibrary)('adds each reactant in order for $id', async ({ reactants, result }) => {
  vi.useFakeTimers()
  const { addToFlask, runReaction } = store.getState()
  for (const id of ['Ne', 'Ar', 'Kr', 'Xe']) addToFlask(id)
  const previousKey = store.getState().reactionKey

  const run = runReaction(reactants)
  for (const index of reactants.keys()) {
    if (index > 0) await vi.advanceTimersToNextTimerAsync()
    expect(store.getState()).toMatchObject({
      flask: reactants.slice(0, index + 1), reactionKey: previousKey + index + 1,
    })
  }
  await run
  expect(store.getState().lastResult).toEqual(result)

  const replay = runReaction(reactants)
  await vi.runAllTimersAsync()
  await replay
  expect(store.getState()).toMatchObject({
    flask: [...reactants], lastResult: result, reactionKey: previousKey + 2 * reactants.length,
  })
})

test('keeps the current flask when a library recipe exceeds the substance limit', async () => {
  const { addToFlask, runReaction } = store.getState()
  addToFlask('Na')
  const before = store.getState()

  await runReaction(['H', 'He', 'Ne', 'Ar', 'Kr'])
  expect(store.getState()).toBe(before)
})

test('only completes the latest library run, even when both start with the same reagent', async () => {
  vi.useFakeTimers()
  const { runReaction } = store.getState()
  const first = runReaction(['agno3', 'nacl'])
  const second = runReaction(['agno3', 'ki'])
  await vi.runAllTimersAsync()
  await Promise.all([first, second])
  expect(store.getState().flask).toEqual(['agno3', 'ki'])
})

test('clearing the flask cancels the remaining library additions', async () => {
  vi.useFakeTimers()
  const { clearFlask, runReaction } = store.getState()
  const run = runReaction(['bacl2', 'h2so4'])
  clearFlask()
  await vi.runAllTimersAsync()
  await run
  expect(store.getState()).toMatchObject({ flask: [], lastResult: null })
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
