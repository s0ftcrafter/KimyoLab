import { memo, useEffect, useId, useRef } from 'react'
import { animateFlask } from './effects/animate'
import { BOTTOM, DEFAULT_LIQUID, FLASK_HEIGHT, FLASK_WIDTH, GLASS_PATH, type Scene } from './effects/scene'

const pieces = [
  'M-29 -4 Q-31 -9 -24 -15 L-15 -20 Q-11 -23 -7 -19 L1 -12 Q4 -7 0 -4 L-12 1 H-23 Z',
  'M-6 -4 Q-7 -8 -3 -12 L5 -25 Q8 -28 13 -24 L24 -18 Q28 -15 26 -11 L22 -4 Q20 -1 17 0 L4 1 Z',
  'M15 -1 Q12 -5 17 -10 L25 -15 Q30 -16 32 -11 L35 -6 Q35 -1 29 1 H20 Z',
]

function Solid({ id, x, y, metal, color, floating }: Scene['solids'][number]) {
  const paths = floating ? [pieces[1]] : pieces
  return (
    <g transform={`translate(${x} ${y})`}>
      <g fill={color} data-solid={id}>
        {metal ? paths.map((path, index) => (
          <path key={path} d={path} fillOpacity={0.82 + index * 0.09} stroke="#0f1714" strokeWidth="1" strokeOpacity=".45" />
        )) : Array.from({ length: 33 }, (_, index) => {
          const row = Math.floor(index / 8)
          return <circle key={index} cx={(index % 8 - 3.5) * (6.2 - row)} cy={-row * 4 - (index % 3)}
            r={1.4 + index % 4 * 0.55} opacity={0.62 + index % 5 * 0.09} />
        })}
      </g>
    </g>
  )
}

export const Flask = memo(function Flask({ scene, reactionKey, simplified, compact }: {
  scene: Scene
  reactionKey: number
  simplified: boolean
  compact: boolean
}) {
  const id = useId()
  const frame = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const base = useRef<SVGPathElement>(null)
  const tint = useRef<SVGPathElement>(null)
  const mask = useRef<SVGCircleElement>(null)
  const solid = useRef<SVGGElement>(null)
  const liquid = useRef({ surface: BOTTOM, color: DEFAULT_LIQUID })
  const settings = useRef({ simplified, compact })
  const animation = useRef<ReturnType<typeof animateFlask> | null>(null)

  useEffect(() => {
    settings.current = { simplified, compact }
    animation.current?.setOptions(settings.current)
  }, [simplified, compact])

  useEffect(() => {
    if (!frame.current || !canvas.current || !base.current || !tint.current || !mask.current || !solid.current) return
    const running = animateFlask({
      frame: frame.current, canvas: canvas.current, base: base.current, tint: tint.current, mask: mask.current, solid: solid.current,
    }, scene, reactionKey, settings.current, liquid.current)
    animation.current = running
    return () => {
      running.stop()
      animation.current = null
    }
  }, [scene, reactionKey])

  return (
    <div className="a-vessel" ref={frame} aria-hidden="true">
      <svg viewBox={`0 0 ${FLASK_WIDTH} ${FLASK_HEIGHT}`}>
        <defs>
          <clipPath id={`${id}-glass`}><path d={GLASS_PATH} /></clipPath>
          <clipPath id={`${id}-dye`}><circle id={`${id}-circle`} ref={mask} cx="200" cy="420" r="0" /></clipPath>
          <mask id={`${id}-clear`} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="480">
            <rect width="400" height="480" fill="white" />
            <use href={`#${id}-circle`} fill="black" />
          </mask>
        </defs>
        <path d={GLASS_PATH} fill="var(--glass)" />
        <g clipPath={`url(#${id}-glass)`}>
          <path ref={base} data-liquid="base" data-mask={`url(#${id}-clear)`} />
          <path ref={tint} data-liquid="tint" clipPath={`url(#${id}-dye)`} />
          <g ref={solid}>{scene.solids.map((solid) => <Solid key={solid.id} {...solid} />)}</g>
          <path d="M171 74 V157" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity=".25" />
        </g>
        <path d={GLASS_PATH} fill="none" stroke="var(--glass-edge)" strokeWidth="4" strokeLinejoin="round" />
        <rect x="147" y="45" width="106" height="14" rx="6" fill="var(--surface)" stroke="var(--glass-edge)" strokeWidth="4" />
      </svg>
      <canvas ref={canvas} width={0} height={0} />
    </div>
  )
})
