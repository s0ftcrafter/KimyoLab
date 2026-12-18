import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { markInstructionsSeen, shouldShowInstructions } from '../src/designs/a/instructions-visit'

beforeEach(() => {
  const entries = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => entries.set(key, value),
    clear: () => entries.clear(),
  })
})

afterEach(() => vi.unstubAllGlobals())

it('opens on the first visit and stays closed on subsequent visits', () => {
  expect(shouldShowInstructions()).toBe(true)
  expect(shouldShowInstructions()).toBe(true)
  markInstructionsSeen()
  expect(shouldShowInstructions()).toBe(false)
  localStorage.clear()
  expect(shouldShowInstructions()).toBe(true)
})

it('opens safely when storage is unavailable', () => {
  const unavailable = () => { throw new Error('Storage unavailable') }
  vi.stubGlobal('localStorage', { getItem: unavailable, setItem: unavailable })
  expect(shouldShowInstructions()).toBe(true)
  expect(markInstructionsSeen).not.toThrow()
})
