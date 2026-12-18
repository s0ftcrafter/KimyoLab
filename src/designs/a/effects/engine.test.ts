import { describe, expect, test } from 'vitest'
import { react } from '../../../engine'
import { resolveSubstance } from '../../../engine/substances'
import { gasEmitter } from './gas'
import { ParticlePool, canvasResolution, gasInterval, randomSequence, scheduledSpawns, type Particle } from './engine'
import { sedimentTop, settlingY } from './precipitate'
import { DEFAULT_LIQUID, liquidLevel, liquidSurface, prepareScene } from './scene'

const bubble: Particle = {
  kind: 'bubble', start: 0, life: 1, x: 200, y: 420, size: 4, drift: 6, phase: 0, color: '#fff',
}

describe('particle engine', () => {
  test.each([[false, false, 150], [false, true, 60], [true, false, 40], [true, true, 24]] as const)(
    'caps the pool with simplified=%s and compact=%s', (simplified, compact, limit) => {
      const pool = new ParticlePool(simplified, compact)
      for (let i = 0; i < 200; i++) pool.emit({ ...bubble })
      expect(pool.particles).toHaveLength(limit)
      pool.expire(1)
      expect(pool.particles).toHaveLength(0)
      pool.emit({ ...bubble, start: 1 })
      expect(pool.particles).toHaveLength(1)
    },
  )

  test('applies the simplified cap to particles already alive', () => {
    const pool = new ParticlePool(false)
    for (let i = 0; i < 100; i++) pool.emit({ ...bubble })
    pool.setBudget(false, true)
    expect(pool.particles).toHaveLength(60)
    pool.setBudget(true, true)
    expect(pool.particles).toHaveLength(24)
    pool.emit(bubble)
    expect(pool.particles).toHaveLength(24)
    pool.setBudget(false, false)
    pool.emit(bubble)
    expect(pool.particles).toHaveLength(25)
  })

  test.each([
    ['low', 0.15, 6], ['medium', 0.07, 14], ['high', 0.03, 33],
  ] as const)('emits %s gas at the specified rate across uneven frame times', (intensity, interval, perSecond) => {
    const pool = new ParticlePool(false)
    const scene = prepareScene([resolveSubstance('h2o')!], null)
    const emit = gasEmitter({ kind: 'gas', gas: 'H2', color: null, intensity }, scene, pool, randomSequence(1))
    expect(gasInterval(intensity)).toBe(interval)
    emit(interval - 0.001)
    expect(pool.particles).toHaveLength(0)
    emit(interval)
    expect(pool.particles).toHaveLength(1)
    emit(0.43)
    emit(1)
    emit(1)
    expect(pool.particles).toHaveLength(perSecond)
    expect(scheduledSpawns(20, interval, 4)).toBe(Math.floor(4 / interval))
  })

  test('does not draw bubbles for gas from a dry reaction', () => {
    const scene = prepareScene(['H', 'S'].map((id) => resolveSubstance(id)!), react(['H', 'S']))
    const gas = scene.effects.find((effect) => effect.kind === 'gas')!
    const pool = new ParticlePool(false)
    gasEmitter(gas, scene, pool, randomSequence(1))(1)
    expect(scene.level).toBe(0)
    expect(pool.particles).toHaveLength(0)
  })

  test('flakes finish on the irregular bottom layer', () => {
    const surface = liquidSurface(0.55)
    for (const x of [74, 194, 234, 328]) {
      const start = surface + 10
      const top = sedimentTop(x, surface)
      expect(settlingY(start, x, surface, 0)).toBe(start)
      expect(settlingY(start, x, surface, 0.5)).toBeGreaterThan(start)
      expect(settlingY(start, x, surface, 1)).toBeCloseTo(top)
      expect(settlingY(start, x, surface, 2)).toBeCloseTo(top)
      const height = (452 - top) / (452 - surface)
      expect(height).toBeGreaterThanOrEqual(0.08)
      expect(height).toBeLessThanOrEqual(0.14)
    }
    expect(sedimentTop(74, surface)).not.toBe(sedimentTop(194, surface))
  })
})

test.each([[1, 320, 384], [1.5, 480, 576], [3, 640, 768]])('sizes the canvas at pixel ratio %d', (ratio, width, height) => {
  expect(canvasResolution(319.9, 383.88, ratio)).toEqual({ width, height })
})

describe('flask liquid', () => {
  test('keeps the flask dry when heating iron and sulfur', () => {
    const ids = ['Fe', 'S']
    const scene = prepareScene(ids.map((id) => resolveSubstance(id)!), react(ids))
    expect(scene.level).toBe(0)
    expect(scene.solids.map(({ id }) => id)).toEqual(ids)
  })

  test.each([[0, 0], [1, 0.35], [2, 0.55], [3, 0.7], [4, 0.7]])('uses the specified fill for %d substances', (count, expected) => {
    expect(liquidLevel(count)).toBe(expected)
    expect(liquidSurface(liquidLevel(count))).toBeCloseTo(452 - 280 * expected)
  })

  test.each(['#e8f4ff', '#FFF', '#ffffff', '#f7f5ee', 'white', null])('uses the translucent fill for %s', (solutionColor) => {
    const ids = ['cuso4', 'naoh']
    const scene = prepareScene(ids.map((id) => resolveSubstance(id)!), { ...react(ids), solutionColor })
    expect(scene.targetColor).toBe(DEFAULT_LIQUID)
  })

  test.each([
    [['cuso4'], 'rgba(63,167,224,0.85)'], [['fecl3'], 'rgba(201,131,46,0.85)'],
    [['naoh', 'phenolphthalein'], 'rgba(224,33,138,0.85)'],
  ] as const)('uses the coloured fill for %j', (ids, expected) => {
    expect(prepareScene(ids.map((id) => resolveSubstance(id)!), react(ids)).targetColor).toBe(expected)
  })

  test('does not choose the color of a solid metal as the liquid color', () => {
    const water = resolveSubstance('h2o')!
    const copper = resolveSubstance('Cu')!
    const scene = prepareScene([water, copper], null)
    expect(scene.targetColor).toBe(DEFAULT_LIQUID)
    expect(scene.solids.map(({ id }) => id)).toEqual(['Cu'])
  })

  test.each(['Li', 'Na', 'K', 'Cu'])('makes %s float only if it is lighter than water and water is present', (id) => {
    const metal = resolveSubstance(id)!
    const water = resolveSubstance('h2o')!
    expect(prepareScene([metal], react([id])).solids[0].floating).toBe(false)
    expect(prepareScene([metal, water], react([id, 'h2o'])).solids[0].floating).toBe(id !== 'Cu')
  })
})
