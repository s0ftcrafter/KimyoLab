import { useEffect, useRef } from 'react'
import { drawFlask, makeGlass, VIEW_HEIGHT, VIEW_WIDTH } from './effects/drawFlask'
import { makeParticles, mixColor, MOTION_END, type Scene } from './effects/scene'

export function FlaskCanvas({ scene, simplified }: { scene: Scene; simplified: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const timelineRef = useRef<{ scene: Scene; start: number; from: string; color: string } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const glass = makeGlass(ctx)
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const previous = timelineRef.current
    const from = previous?.scene.hasLiquid && scene.hasLiquid ? previous.color : scene.source
    const timeline = previous?.scene === scene ? previous : { scene, start: performance.now(), from, color: from }
    timelineRef.current = timeline
    const hasMotion = scene.effects.length > 0 || (scene.hasLiquid && timeline.from !== scene.target)
    let particles = makeParticles(scene.effects, scene.hasLiquid, scene.glowColor, scene.seed, simplified || media.matches)
    let frame = 0

    function paint(target: HTMLCanvasElement, context: CanvasRenderingContext2D, seconds: number) {
      const { width, height } = target
      const scale = Math.min(width / VIEW_WIDTH, height / VIEW_HEIGHT)
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, width, height)
      context.setTransform(scale, 0, 0, scale, (width - VIEW_WIDTH * scale) / 2, (height - VIEW_HEIGHT * scale) / 2)
      timeline.color = mixColor(timeline.from, scene.target, seconds / 1.25)
      drawFlask(context, glass, scene, particles, seconds, media.matches, timeline.color)
    }

    function elapsed(now: number) {
      return hasMotion && !media.matches ? Math.min(MOTION_END, (now - timeline.start) / 1000) : MOTION_END
    }

    function animate(now: number) {
      if (!canvas || !ctx) return
      const seconds = elapsed(now)
      paint(canvas, ctx, seconds)
      frame = seconds < MOTION_END ? requestAnimationFrame(animate) : 0
    }

    function resize() {
      if (!canvas || !ctx) return
      const bounds = canvas.getBoundingClientRect()
      const pixelRatio = Math.min(window.devicePixelRatio || 1, simplified ? 1 : 1.5)
      canvas.width = Math.max(1, Math.round(bounds.width * pixelRatio))
      canvas.height = Math.max(1, Math.round(bounds.height * pixelRatio))
      paint(canvas, ctx, elapsed(performance.now()))
    }

    function motionPreferenceChanged() {
      cancelAnimationFrame(frame)
      particles = makeParticles(scene.effects, scene.hasLiquid, scene.glowColor, scene.seed, simplified || media.matches)
      if (media.matches) timeline.start = performance.now() - MOTION_END * 1000
      animate(performance.now())
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    media.addEventListener('change', motionPreferenceChanged)
    if (media.matches) timeline.start = performance.now() - MOTION_END * 1000
    resize()
    if (elapsed(performance.now()) < MOTION_END) frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      media.removeEventListener('change', motionPreferenceChanged)
    }
  }, [scene, simplified])

  return <canvas ref={canvasRef} className="b-canvas" aria-hidden="true" />
}
