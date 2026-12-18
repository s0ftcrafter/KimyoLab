import type { ReactionResult } from '../../../engine/types'

export function flameColor(result: ReactionResult | null) {
  if (result?.reactants.includes('K')) return '#b388ff'
  if (result?.reactants.includes('Na')) return '#ffd23f'
  if (result?.reactants.includes('Mg')) return '#fff'
  return '#ffb057'
}

export function smokeColor(result: ReactionResult | null) {
  const effect = result?.effects.find(({ kind }) => kind === 'smoke')
  if (effect && 'color' in effect && typeof effect.color === 'string') return effect.color
  return result?.products.includes('FeCl3') ? '#a35f40' : '#e1e5e7'
}
