import { expect, test } from 'vitest'
import { layoutAt } from './layout'

test.each([
  [375, 812, 'phone'],
  [390, 844, 'phone'],
  [767, 1024, 'phone'],
  [812, 375, 'phone'],
  [844, 390, 'phone'],
  [844, 479, 'phone'],
  [844, 480, 'tablet-landscape'],
  [768, 1024, 'tablet-portrait'],
  [1024, 768, 'tablet-landscape'],
  [1279, 720, 'tablet-landscape'],
  [1280, 720, 'desktop'],
  [1920, 1080, 'desktop'],
])('uses the expected layout at %d×%d', (width, height, layout) => {
  expect(layoutAt(width, height)).toBe(layout)
})
