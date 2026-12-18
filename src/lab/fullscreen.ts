import { useSyncExternalStore } from 'react'

type FullscreenDocument = Partial<Pick<Document, 'fullscreenEnabled' | 'exitFullscreen'>> & {
  documentElement: Partial<Pick<HTMLElement, 'requestFullscreen'>>
}

export function supportsFullscreen(doc: FullscreenDocument) {
  return doc.fullscreenEnabled === true
    && typeof doc.documentElement.requestFullscreen === 'function'
    && typeof doc.exitFullscreen === 'function'
}

function subscribe(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}

function isFullscreen() {
  return Boolean(document.fullscreenElement)
}

async function toggle() {
  if (!supportsFullscreen(document)) return

  try {
    if (isFullscreen()) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    return
  }
}

export function useFullscreen() {
  const active = useSyncExternalStore(subscribe, isFullscreen, () => false)
  return { supported: typeof document !== 'undefined' && supportsFullscreen(document), isFullscreen: active, toggle }
}
