import { expect, test } from 'vitest'
import { allowsSubstanceDrag } from '../src/lab/dnd'

test.each([
  ['mouse', false, true],
  ['mouse', true, false],
  ['touch', true, false],
  ['touch', false, false],
  ['pen', false, false],
] as const)('drag eligibility with pointer %s and coarse input %s', (pointerType, coarse, expected) => {
  expect(allowsSubstanceDrag(pointerType, coarse)).toBe(expected)
})
