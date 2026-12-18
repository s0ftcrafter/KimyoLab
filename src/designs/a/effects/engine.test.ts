import { describe, expect, test } from 'vitest'
import { gasEmitter } from './gas'
import { ParticlePool, gasInterval, randomSequence, scheduledSpawns, type Particle } from './engine'
import { sedimentTop, settlingY } from './precipitate'
import { DEFAULT_LIQUID, liquidColor, liquidLevel, liquidSurface, prepareScene } from './scene'
import { resolveSubstance } from '../../../engine/substances'

const bubble: Particle = {
  kind: 'bubble', start: 0, life: 1, x: 200, y: 420, size: 4, drift: 6, phase: 0, color: '#fff',
}

describe('particle engine', () => {
  test.each([[false, 150], [true, 40]] as const)('caps the active pool with simplified=%s', (simplified, limit) => {
    const pool = new ParticlePool(simplified)
    for (let i = 0; i < 200; i++) pool.emit({ ...bubble })
    expect(pool.particles).toHaveLength(limit)
    pool.expire(1)
    expect(pool.particles).toHaveLength(0)
    pool.emit({ ...bubble, start: 1 })
    expect(pool.particles).toHaveLength(1)
  })

  test('applies the simplified cap to particles already alive', () => {
    const pool = new ParticlePool(false)
    for (let i = 0; i < 100; i++) pool.emit({ ...bubble })
    pool.setSimplified(true)
    expect(pool.particles).toHaveLength(40)
    pool.emit(bubble)
    expect(pool.particles).toHaveLength(40)
    pool.setSimplified(false)
    pool.emit(bubble)
    expect(pool.particles).toHaveLength(41)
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

describe('flask liquid', () => {
  test.each([[0, 0], [1, 0.35], [2, 0.55], [3, 0.7], [4, 0.7]])('uses the specified fill for %d substances', (count, expected) => {
    expect(liquidLevel(count)).toBe(expected)
    expect(liquidSurface(liquidLevel(count))).toBeCloseTo(452 - 280 * expected)
  })

  test('prefers the result color, then the most recent dissolved substance, then the default', () => {
    const dissolved = [{ color: '#ffffff' }, { color: '#abcdef' }]
    expect(liquidColor('#ff0000', dissolved)).toBe('#ff0000')
    expect(liquidColor(null, dissolved)).toBe('#abcdef')
    expect(liquidColor(undefined, [])).toBe(DEFAULT_LIQUID)
  })

  test('does not choose the color of a solid metal as the liquid color', () => {
    const water = resolveSubstance('h2o')!
    const copper = resolveSubstance('Cu')!
    const scene = prepareScene([water, copper], null)
    expect(scene.targetColor).toBe(water.color)
    expect(scene.solids.map(({ id }) => id)).toEqual(['Cu'])
  })
})
