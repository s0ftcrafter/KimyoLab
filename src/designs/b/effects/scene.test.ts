import { expect, test } from 'vitest'
import { react, resolveSubstance, type Effect } from '../../../engine'
import { makeParticles, MAX_PARTICLES, mixColor, MOTION_END, particleProgress, prepareScene } from './scene'

const gas = { kind: 'gas', gas: 'Cl2', color: '#a9b63a', intensity: 'high' } satisfies Effect
const sediment = { kind: 'precipitate', color: '#ffffff' } satisfies Effect

test('interpolates channels and clamps to the start and end colors', () => {
  expect(mixColor('#000033', '#ff66ff', 0.5)).toBe('#803399')
  expect(mixColor('#913644', '#7bcada', -1)).toBe('#913644')
  expect(mixColor('#913644', '#7bcada', 2)).toBe('#7bcada')
})

test('particle creation is repeatable, uses gas intensity and respects the budget', () => {
  const regular = makeParticles([gas, sediment], true, '#be96ff', 10, false)
  expect(makeParticles([gas, sediment], true, '#be96ff', 10, false)).toEqual(regular)
  expect(regular.filter(({ kind }) => kind === 'bubble').length).toBeGreaterThan(
    makeParticles([{ ...gas, intensity: 'low' }], true, '#be96ff', 10, false).filter(({ kind }) => kind === 'bubble').length,
  )
  expect(makeParticles([gas, sediment], true, '#be96ff', 10, true).length).toBeLessThan(regular.length)
  expect(makeParticles(Array<Effect>(20).fill(gas), true, '#be96ff', 10, false).length).toBeLessThanOrEqual(MAX_PARTICLES)
  expect(makeParticles([gas], false, '#be96ff', 10, false).every(({ kind, color }) => kind === 'vapor' && color === gas.color)).toBe(true)
})

test('transient particles expire while sediment settles, including with reduced motion', () => {
  const particles = makeParticles([gas, sediment], true, '#be96ff', 10, false)
  const bubble = particles.find(({ kind }) => kind === 'bubble')!
  const grain = particles.find(({ kind }) => kind === 'sediment')!
  expect(particleProgress(bubble, 0, false)).toBeNull()
  expect(particleProgress(bubble, (bubble.start + bubble.end) / 2, false)).toBeCloseTo(0.5)
  expect(particleProgress(bubble, MOTION_END, false)).toBeNull()
  expect(particleProgress(bubble, MOTION_END, true)).toBeGreaterThan(0)
  expect(particleProgress(grain, MOTION_END, false)).toBe(1)
  expect(particleProgress(grain, 0, true)).toBe(1)
})

test('uses engine solution colors and the characteristic colors of potassium and sodium', () => {
  const sceneFor = (ids: string[]) => prepareScene(ids.map((id) => resolveSubstance(id)!), react(ids), 1)
  expect(sceneFor(['K', 'h2o'])).toMatchObject({ hasLiquid: true, glowColor: '#be96ff', surfaceMetals: ['K'] })
  expect(sceneFor(['Na', 'h2o'])).toMatchObject({ hasLiquid: true, glowColor: '#ffe25f' })
  const ids = ['naoh', 'phenolphthalein']
  expect(sceneFor(ids).target).toBe(react(ids).solutionColor)
  expect(sceneFor(['Fe']).hasLiquid).toBe(false)
  expect(sceneFor(['caco3', 'hcl']).dissolving).toEqual(new Set(['caco3']))
})
