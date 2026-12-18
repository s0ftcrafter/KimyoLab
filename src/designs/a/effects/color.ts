import { clampProgress } from './engine'
import { BOTTOM, CENTER, FLASK_HEIGHT, FLASK_WIDTH } from './scene'

export const COLOR_DURATION = 1.5
export const LEVEL_DURATION = 0.6

export function easeOut(progress: number) {
  return 1 - (1 - clampProgress(progress)) ** 3
}

export function liquidSurfaceY(x: number, surface: number, seconds: number, simplified: boolean) {
  if (simplified) return surface
  const phase = seconds * Math.PI / 2
  return surface + 2 * (Math.sin(x / 70 + phase) + Math.sin(x / 43 - phase))
}

export function liquidPath(surface: number, seconds: number, simplified: boolean) {
  if (surface >= BOTTOM) return ''
  const points = Array.from({ length: 41 }, (_, index) => {
    const x = index * 10
    return `${index ? 'L' : 'M'}${x} ${liquidSurfaceY(x, surface, seconds, simplified).toFixed(2)}`
  })
  return `${points.join(' ')} V${FLASK_HEIGHT} H0 Z`
}

export function colorRadius(seconds: number) {
  return 320 * easeOut(seconds / COLOR_DURATION)
}

export function drawLiquid(
  base: SVGPathElement, tint: SVGPathElement, mask: SVGCircleElement,
  surface: number, seconds: number, simplified: boolean, from: string, to: string,
) {
  const path = liquidPath(surface, seconds, simplified)
  const settled = from === to || seconds >= COLOR_DURATION
  base.setAttribute('d', path)
  base.setAttribute('fill', settled ? to : from)
  tint.setAttribute('d', settled ? '' : path)
  const crossfade = clampProgress(seconds / COLOR_DURATION)
  base.setAttribute('opacity', simplified && !settled ? String(1 - crossfade) : '1')
  if (settled || simplified) base.removeAttribute('mask')
  else base.setAttribute('mask', base.dataset.mask!)
  if (settled) return

  tint.setAttribute('fill', to)
  tint.setAttribute('opacity', simplified ? String(crossfade) : '1')
  mask.setAttribute('cx', String(CENTER))
  mask.setAttribute('cy', String((surface + BOTTOM) / 2))
  mask.setAttribute('r', String(simplified ? FLASK_WIDTH : colorRadius(seconds)))
}
