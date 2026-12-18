import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  document.addEventListener('fullscreenchange', onChange)
  return () => document.removeEventListener('fullscreenchange', onChange)
}

function isFullscreen() {
  return Boolean(document.fullscreenElement)
}

async function toggle() {
  if (!document.fullscreenEnabled) return

  try {
    if (isFullscreen()) await document.exitFullscreen?.()
    else await document.documentElement.requestFullscreen?.()
  } catch {
    return
  }
}

export function useFullscreen() {
  return { isFullscreen: useSyncExternalStore(subscribe, isFullscreen, () => false), toggle }
}
