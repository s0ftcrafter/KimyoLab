import type { useLab } from '../../lab/useLab'
import type { Element } from '../../types/chemistry'

export type Lab = ReturnType<typeof useLab>
export type T = Lab['t']

export const categories = [
  'alkali-metal', 'alkaline-earth-metal', 'transition-metal', 'post-transition-metal', 'metalloid',
  'nonmetal', 'halogen', 'noble-gas', 'lanthanide', 'actinide', 'unknown',
] satisfies Element['category'][]
