import { expect, test } from 'vitest'
import { elementInDirection, positionedElements } from './periodic'

test('keyboard navigation crosses gaps and follows the displayed f-block', () => {
  const hydrogen = positionedElements[0]
  const lanthanum = positionedElements[56]
  expect(positionedElements).toHaveLength(118)
  expect(elementInDirection(hydrogen, 'ArrowRight')?.symbol).toBe('He')
  expect(elementInDirection(hydrogen, 'ArrowLeft')).toBeUndefined()
  expect(elementInDirection(hydrogen, 'ArrowDown')?.symbol).toBe('Li')
  expect(elementInDirection(lanthanum, 'ArrowDown')?.symbol).toBe('Ac')
  expect(elementInDirection(lanthanum, 'ArrowUp')?.symbol).toBe('Y')
})
