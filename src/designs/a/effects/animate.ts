import { COLOR_DURATION, drawLiquid, easeOut, LEVEL_DURATION, liquidSurfaceY } from './color'
import { drawDeposit } from './deposit'
import { dissolveEmitter, solidScale } from './dissolve'
import { clampProgress, EFFECT_DURATION, ParticlePool, randomSequence } from './engine'
import { drawFlame } from './flame'
import { drawBubble, gasEmitter } from './gas'
import { drawGlow } from './glow'
import { drawHeat } from './heat'
import { drawFlake, drawSediment, precipitateEmitter } from './precipitate'
import { BOTTOM, CENTER, FLASK_HEIGHT, FLASK_WIDTH, GLASS_PATH, liquidHalfWidth, type Scene } from './scene'
import { drawCloud, smokeEmitter } from './smoke'
import { drawSplash, shakeOffset, splashEmitter } from './vigorous'

export type LiquidState = { surface: number; color: string }

interface FlaskNodes {
  frame: HTMLDivElement
  canvas: HTMLCanvasElement
  base: SVGPathElement
  tint: SVGPathElement
  mask: SVGCircleElement
  solid: SVGGElement
}

export function animateFlask(nodes: FlaskNodes, scene: Scene, key: number, initiallySimplified: boolean, current: LiquidState) {
  const { frame, canvas, base, tint, mask, solid } = nodes
  const context = canvas.getContext('2d')
  const glass = new Path2D(GLASS_PATH)
  const pool = new ParticlePool(initiallySimplified)
  const random = randomSequence(key)
  const { effects, kinds, gasOrigin } = scene
  const precipitate = effects.find((effect) => effect.kind === 'precipitate')
  const deposit = effects.find((effect) => effect.kind === 'deposit')
  const dissolved = kinds.has('dissolve') && gasOrigin
  const animatedSolids = scene.solids.flatMap((piece, index) => piece.floating || piece === dissolved
    ? [{ piece, node: solid.children[index].firstElementChild! }] : [])
  const fromSurface = current.surface
  const fromColor = current.color
  let simplified = initiallySimplified

  function surfaceAt(seconds: number) {
    return fromSurface + (scene.surface - fromSurface) * easeOut(seconds / LEVEL_DURATION)
  }

  function positionAt(piece: Scene['solids'][number], surface: number, seconds: number) {
    if (!piece.floating) return piece
    const vigorous = piece.reacts && kinds.has('vigorous')
    const agitation = vigorous ? Math.sin(seconds * 7) * 21 * (1 - easeOut(seconds - 4)) : 0
    const drift = simplified ? 0 : Math.sin(seconds * 2) * 22 + agitation
    const width = liquidHalfWidth(surface - 25) - 29
    const x = CENTER + Math.max(-width, Math.min(width, piece.x - CENTER + drift))
    return { x, y: liquidSurfaceY(x, surface, seconds, simplified) + 4 }
  }

  const emitters = effects.flatMap((effect) => {
    switch (effect.kind) {
      case 'gas': return [gasEmitter(effect, scene, pool, random, (start) => gasOrigin && positionAt(gasOrigin, surfaceAt(start), start))]
      case 'precipitate': return [precipitateEmitter(effect.color, scene.surface, pool, random)]
      case 'dissolve': return gasOrigin ? [dissolveEmitter(gasOrigin, pool, random)] : []
      case 'vigorous': return [splashEmitter(scene.targetColor, pool, random)]
      case 'smoke': return [smokeEmitter(scene.smokeColor, pool, random)]
      default: return []
    }
  })
  const started = performance.now()
  let handle: number | null = null
  let stableCanvas = false

  function render(now: number) {
    handle = null
    const seconds = Math.max(0, (now - started) / 1000)
    const surface = surfaceAt(seconds)
    const live = seconds < EFFECT_DURATION + 0.5
    const scale = dissolved ? solidScale(seconds) : 1
    current.surface = surface
    current.color = seconds >= 0.75 || fromSurface === BOTTOM ? scene.targetColor : fromColor

    if (fromSurface === BOTTOM) drawLiquid(base, tint, mask, surface, seconds, simplified, scene.targetColor, scene.targetColor)
    else drawLiquid(base, tint, mask, surface, seconds, simplified, fromColor, scene.targetColor)
    if (kinds.has('vigorous')) frame.style.setProperty('--a-shake', `${shakeOffset(seconds, simplified)}px`)
    for (const { piece, node } of animatedSolids) {
      const { x, y } = positionAt(piece, surface, seconds)
      node.setAttribute('transform', `translate(${x - piece.x} ${y - piece.y}) scale(${piece === dissolved ? scale : 1})`)
    }

    if (context && !stableCanvas) {
      context.setTransform(canvas.width / FLASK_WIDTH, 0, 0, canvas.height / FLASK_HEIGHT, 0, 0)
      context.clearRect(0, 0, FLASK_WIDTH, FLASK_HEIGHT)
      context.save()
      context.clip(glass)

      if (live) {
        pool.expire(seconds)
        for (const emit of emitters) emit(seconds)
        pool.expire(seconds)
      }

      if (precipitate) {
        context.save()
        context.beginPath()
        context.rect(0, surface, FLASK_WIDTH, BOTTOM - surface)
        context.clip()
        drawSediment(context, precipitate.color, surface, seconds, simplified)
        for (const particle of pool.particles) {
          if (!live || particle.kind !== 'flake') continue
          drawFlake(context, particle, clampProgress((seconds - particle.start) / particle.life), surface, simplified)
        }
        context.restore()
      }

      if (deposit && gasOrigin) drawDeposit(context, deposit.color, gasOrigin.x, gasOrigin.y, scale, seconds)
      if (live) {
        for (const particle of pool.particles) {
          if (particle.kind !== 'bubble' && particle.kind !== 'dissolveBubble') continue
          const limit = particle.kind === 'dissolveBubble' ? Math.max(surface, particle.y - 30) : surface
          drawBubble(context, particle, clampProgress((seconds - particle.start) / particle.life), limit, simplified)
        }
        if (kinds.has('glow') || kinds.has('flame')) drawGlow(context, surface, seconds, simplified)
        if (kinds.has('flame')) drawFlame(context, scene.flameColor, surface, seconds, simplified)
      }
      context.restore()

      if (live) {
        for (const particle of pool.particles) {
          const progress = clampProgress((seconds - particle.start) / particle.life)
          if (particle.kind === 'splash' && !simplified) drawSplash(context, particle, progress)
          if (particle.kind === 'smoke' || particle.kind === 'vapor') drawCloud(context, particle, progress, simplified)
        }
        if (kinds.has('heat') && seconds < 3) drawHeat(context, seconds, simplified, surface < BOTTOM)
      }
      context.globalAlpha = 1
      stableCanvas = !live || !effects.length
    }

    const liquidTransition = seconds < LEVEL_DURATION || fromColor !== scene.targetColor && seconds < COLOR_DURATION
    if ((!simplified && scene.level > 0) || liquidTransition || live && effects.length > 0) {
      handle = requestAnimationFrame(render)
    }
  }

  render(started)
  return {
    setSimplified(value: boolean) {
      if (simplified === value) return
      simplified = value
      pool.setSimplified(value)
      if (handle === null) handle = requestAnimationFrame(render)
    },
    stop() {
      if (handle !== null) cancelAnimationFrame(handle)
      frame.style.removeProperty('--a-shake')
      for (const { node } of animatedSolids) node.removeAttribute('transform')
    },
  }
}
