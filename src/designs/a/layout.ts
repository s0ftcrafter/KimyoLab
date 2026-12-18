import { useSyncExternalStore } from 'react'

export function layoutAt(width: number, height: number) {
  if (width >= 1280) return 'desktop'
  if (width < 768 || (width > height && height < 480)) return 'phone'
  return width > height ? 'tablet-landscape' : 'tablet-portrait'
}

function subscribe(onResize: () => void) {
  window.addEventListener('resize', onResize)
  return () => window.removeEventListener('resize', onResize)
}

const viewportLayout = () => layoutAt(window.innerWidth, window.innerHeight)
const serverLayout = () => 'desktop' as const

export function useLayout() {
  return useSyncExternalStore(subscribe, viewportLayout, serverLayout)
}
