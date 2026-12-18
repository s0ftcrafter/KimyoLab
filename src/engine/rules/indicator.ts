import indicatorsData from '../../data/rules/indicators.json'
import type { IndicatorInfo } from '../../types/chemistry'
import { classify, medium } from '../classify'
import type { Medium } from '../classify'
import type { Substance } from '../substances'
import type { RuleResult } from '../types'

const indicators = indicatorsData as Record<string, IndicatorInfo>
const mediumNames: Record<Medium, { ru: string; uz: string }> = {
  acid: { ru: 'кислой', uz: 'kislotali' },
  neutral: { ru: 'нейтральной', uz: 'neytral' },
  base: { ru: 'щелочной', uz: 'ishqoriy' },
}

export function indicator(
  substances: readonly Substance[],
  solution?: { formulas: string[]; amounts: number[] },
): RuleResult | null {
  const dye = substances.find((substance) => classify(substance) === 'indicator' && Object.hasOwn(indicators, substance.id))
  if (!dye) return null
  const others = substances.filter((substance) => classify(substance) !== 'indicator')
  const state = solution ? medium(solution.formulas, solution.amounts) : medium(others)
  const color = indicators[dye.id][state]
  const name = mediumNames[state]
  return {
    reactants: substances.map(({ formula }) => formula).sort(),
    products: [],
    marks: {},
    type: 'indicator',
    solutionColor: color === 'none' ? null : color,
    description: color === 'none' ? {
      ru: `${dye.name.ru} остаётся бесцветным в ${name.ru} среде.`,
      uz: `${dye.name.uz} ${name.uz} muhitda rangsiz qoladi.`,
    } : {
      ru: `${dye.name.ru} показывает окраску, характерную для ${name.ru} среды.`,
      uz: `${dye.name.uz} ${name.uz} muhitga xos rangga kiradi.`,
    },
  }
}
