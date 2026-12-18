import { expect, test } from 'vitest'
import { useLabStore } from '../src/store/useLabStore'

test('adds substances to the flask and clears its contents', () => {
  const { addToFlask, clearFlask } = useLabStore.getState()
  expect(useLabStore.getState().flaskContents).toEqual([])

  addToFlask('water')
  addToFlask('sodium-chloride')
  expect(useLabStore.getState().flaskContents).toEqual(['water', 'sodium-chloride'])

  clearFlask()
  expect(useLabStore.getState().flaskContents).toEqual([])
})
