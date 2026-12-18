import { describe, expect, test } from 'vitest'
import { supportsFullscreen } from '../src/lab/fullscreen'

describe('fullscreen support', () => {
  const fullscreen = async () => {}
  const supported = {
    fullscreenEnabled: true,
    documentElement: { requestFullscreen: fullscreen },
    exitFullscreen: fullscreen,
  }

  test('requires a permitted Fullscreen API on the document and its root element', () => {
    expect(supportsFullscreen(supported)).toBe(true)
    expect(supportsFullscreen({ ...supported, fullscreenEnabled: false })).toBe(false)
  })

  test('rejects absent APIs and browsers with video-only fullscreen support', () => {
    const videoOnly = { requestFullscreen: undefined, webkitEnterFullscreen: fullscreen }
    expect(supportsFullscreen({ documentElement: {} })).toBe(false)
    expect(supportsFullscreen({ ...supported, documentElement: videoOnly })).toBe(false)
    expect(supportsFullscreen({ ...supported, exitFullscreen: undefined })).toBe(false)
  })
})
