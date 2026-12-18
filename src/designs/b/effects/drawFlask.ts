import { drawParticles } from './particles'
import { mixColor, unit, type Particle, type Scene } from './scene'

export const VIEW_WIDTH = 360
export const VIEW_HEIGHT = 376
const bodyOutline = 'M154 104H206V148Q206 160 215 177L282 303Q304 344 270 344H90Q56 344 78 303L145 177Q154 160 154 148Z'
const innerOutline = 'M160 106H200V148Q200 164 209 179L276 306Q292 337 269 337H91Q68 337 84 306L151 179Q160 164 160 148Z'

export function makeGlass(ctx: CanvasRenderingContext2D) {
  const body = new Path2D(bodyOutline)
  const inner = new Path2D(innerOutline)
  const reflection = new Path2D('M161 123V150Q162 166 150 188L91 304M82 321Q82 332 98 335H167M207 168L267 285')
  const glass = ctx.createLinearGradient(70, 0, 291, 0)
  glass.addColorStop(0, '#7bead24a')
  glass.addColorStop(0.16, '#347f8e32')
  glass.addColorStop(0.42, '#0718294a')
  glass.addColorStop(0.67, '#18394940')
  glass.addColorStop(1, '#72d6d451')
  const rim = new Path2D('M149 98Q149 94 154 94H206Q211 94 211 98V105Q211 109 206 109H154Q149 109 149 105Z')
  return { body, inner, reflection, glass, rim }
}

function drawLiquid(ctx: CanvasRenderingContext2D, color: string, surface: number, wave: number) {
  const gradient = ctx.createLinearGradient(0, surface, 0, 343)
  gradient.addColorStop(0, `${color}96`)
  gradient.addColorStop(1, `${color}46`)
  ctx.fillStyle = gradient
  ctx.beginPath()
  ctx.moveTo(63, surface)
  ctx.bezierCurveTo(123, surface - wave, 209, surface + wave, 298, surface - wave * 0.2)
  ctx.lineTo(298, 352)
  ctx.lineTo(63, 352)
  ctx.closePath()
  ctx.fill()

  ctx.strokeStyle = `${mixColor(color, '#ffffff', 0.45)}dc`
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(63, surface)
  ctx.bezierCurveTo(123, surface - wave, 209, surface + wave, 298, surface - wave * 0.2)
  ctx.stroke()
}

function drawSolids(ctx: CanvasRenderingContext2D, scene: Scene, seconds: number) {
  scene.solids.forEach((substance, index) => {
    const floats = scene.surfaceMetals.includes(substance.id)
    const scale = floats || scene.dissolving.has(substance.id) ? 1 - unit((seconds - 0.25) / 2.55) : 1
    if (!scale) return
    const x = 180 + (floats ? Math.sin(seconds * 9) * 34 : (index - (scene.solids.length - 1) / 2) * 35)
    const y = floats ? scene.surface + 4 : 332 - (index % 2) * 5

    ctx.save()
    ctx.translate(x, y)
    ctx.scale(scale, scale)
    ctx.fillStyle = mixColor(substance.color, '#d7f2f9', 0.2)
    ctx.strokeStyle = '#101f2d'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(-14, 0)
    ctx.lineTo(-9, -9)
    ctx.lineTo(3, -14)
    ctx.lineTo(12, -6)
    ctx.lineTo(9, 2)
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
    ctx.restore()
  })
}

function drawEnergy(ctx: CanvasRenderingContext2D, scene: Scene, seconds: number, reduced: boolean, surface: number) {
  const phase = reduced ? 1.4 : seconds * 13
  const strength = reduced ? 0.7 : unit(seconds * 5) * (1 - unit((seconds - 1.4) / 2.3))
  const { glowColor, kinds } = scene
  if (!strength) return

  if (kinds.has('glow') || kinds.has('flame')) {
    const halo = ctx.createRadialGradient(180, surface, 0, 180, surface, 64)
    halo.addColorStop(0, `${glowColor}be`)
    halo.addColorStop(1, `${glowColor}00`)
    ctx.globalAlpha = strength * (0.8 + 0.16 * Math.sin(phase))
    ctx.fillStyle = halo
    ctx.fillRect(116, surface - 64, 128, 128)
  }

  if (kinds.has('flame')) {
    for (let i = -1; i <= 1; i++) {
      const x = 180 + i * 15
      const height = (69 - Math.abs(i) * 21 + Math.sin(phase + i * 2) * 7) * strength
      ctx.globalAlpha = strength * 0.94
      ctx.fillStyle = i === 0 ? mixColor(glowColor, '#fff7ea', 0.42) : glowColor
      ctx.beginPath()
      ctx.moveTo(x - 13, surface + 3)
      ctx.bezierCurveTo(x - 20, surface - height * 0.46, x + 5, surface - height * 0.38, x + i * 7, surface - height)
      ctx.bezierCurveTo(x + 16, surface - height * 0.66, x + 18, surface - height * 0.33, x + 12, surface + 3)
      ctx.closePath()
      ctx.fill()
    }
  }

  if (kinds.has('heat')) {
    ctx.strokeStyle = '#ffd48c'
    ctx.lineWidth = 2.4
    ctx.globalAlpha = strength * 0.86
    for (let i = -1; i <= 1; i++) {
      const x = 180 + i * 18
      const offset = Math.sin(phase * 0.23 + i) * 4
      ctx.beginPath()
      ctx.moveTo(x + offset, 85)
      ctx.bezierCurveTo(x - 11, 68, x + 12, 62, x + offset, 43 - (1 - Math.abs(i)) * 9)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
}

function drawMarkings(ctx: CanvasRenderingContext2D, glass: ReturnType<typeof makeGlass>) {
  ctx.lineWidth = 2.4
  ctx.strokeStyle = '#a1f1e7'
  ctx.stroke(glass.body)
  ctx.lineWidth = 1.3
  ctx.strokeStyle = '#e1fbf7b5'
  ctx.stroke(glass.reflection)
  ctx.fillStyle = '#335364'
  ctx.fill(glass.rim)
  ctx.strokeStyle = '#b1fff2'
  ctx.stroke(glass.rim)

  ctx.lineWidth = 1.5
  ctx.strokeStyle = '#bbd8dec9'
  for (let i = 0; i < 6; i++) {
    const x = 212 + i * 7
    const y = 229 + i * 14
    ctx.beginPath()
    ctx.moveTo(x - (i % 2 === 0 ? 14 : 7), y)
    ctx.lineTo(x, y)
    ctx.stroke()
  }
}

export function drawFlask(ctx: CanvasRenderingContext2D, glass: ReturnType<typeof makeGlass>, scene: Scene, particles: readonly Particle[], seconds: number, reduced: boolean, liquidColor: string) {
  const shake = !reduced && scene.kinds.has('vigorous') ? (1 - unit(seconds / 1.8)) * 4.5 : 0
  const surface = scene.hasLiquid ? scene.surface : 309
  ctx.strokeStyle = '#5c929973'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.ellipse(180, 351, 126, 11, 0, 0, Math.PI * 2)
  ctx.moveTo(25, 351)
  ctx.lineTo(335, 351)
  ctx.stroke()

  ctx.save()
  ctx.translate(Math.sin(seconds * 43) * shake, 0)
  ctx.fillStyle = glass.glass
  ctx.fill(glass.body)
  ctx.save()
  ctx.clip(glass.inner)
  if (scene.hasLiquid) drawLiquid(ctx, liquidColor, surface, 5 + Math.sin(seconds * 16) * shake * 3)
  drawSolids(ctx, scene, seconds)
  drawParticles(ctx, particles, surface, seconds, reduced, true)
  ctx.restore()
  drawEnergy(ctx, scene, seconds, reduced, surface)
  drawParticles(ctx, particles, surface, seconds, reduced, false)
  drawMarkings(ctx, glass)
  ctx.restore()
}
