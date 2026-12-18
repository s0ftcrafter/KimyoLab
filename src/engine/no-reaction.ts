import type { LocalizedText } from '../types/chemistry'
import { classify, isMoreActive, solubility } from './classify'
import { ionsForFormula } from './ions'
import { orderedPair, type Pair } from './reagents'
import { exchangeHasOnlySolubleProducts } from './rules/ion-exchange'
import { isNonOxidizingAcid } from './rules/metal-acid'
import { metalSaltReagents } from './rules/metal-salt'
import type { Substance } from './substances'

export const genericNoReaction: LocalizedText = {
  ru: 'Реакция не идёт в стандартных условиях',
  uz: 'Standart sharoitda reaksiya bormaydi',
}

export function explainNoReaction(reagents: readonly Substance[]): LocalizedText | undefined {
  const unique = [...new Map(reagents.map((substance) => [substance.formula, substance])).values()]
  if (unique.length <= 1) return {
    ru: 'Добавьте второе вещество.',
    uz: "Ikkinchi moddani qo'shing.",
  }
  if (unique.every((substance) => classify(substance).startsWith('metal'))) return {
    ru: unique.length === 2
      ? 'Оба вещества — металлы. При сплавлении они образуют сплав, но химической реакции нет.'
      : 'Все вещества — металлы. При сплавлении они могут образовать сплав.',
    uz: unique.length === 2
      ? 'Ikkala modda ham metall. Ular eritilganda qotishma hosil qiladi, lekin kimyoviy reaksiya bormaydi.'
      : "Barcha moddalar metall. Ular eritilganda qotishma hosil qilishi mumkin.",
  }
  if (unique.some((substance) => classify(substance) === 'noble-gas')) return {
    ru: 'Инертный газ (He, Ne, Ar…) практически не вступает в химические реакции.',
    uz: 'Inert gaz (He, Ne, Ar va boshqalar) deyarli kimyoviy reaksiyaga kirishmaydi.',
  }
  if (unique.length !== 2) return

  const pair: Pair = [unique[0], unique[1]]
  const [metal, other] = orderedPair(pair, (substance) => classify(substance).startsWith('metal'))
  if (metal.kind === 'element' && isMoreActive('H', metal.symbol) && isNonOxidizingAcid(other)) return {
    ru: 'Металл стоит в ряду активности после водорода и не вытесняет его из кислоты.',
    uz: 'Metall faollik qatorida vodoroddan keyin turadi va uni kislotadan siqib chiqarmaydi.',
  }
  const saltPair = metalSaltReagents(pair)
  if (saltPair && isMoreActive(saltPair.displaced.symbol, saltPair.metal.symbol)) return {
    ru: 'Металл менее активен, чем металл в соли, и не вытесняет его.',
    uz: 'Metall tuz tarkibidagi metalldan kamroq faol va uni siqib chiqarmaydi.',
  }
  const saltIons = classify(other) === 'salt' && ionsForFormula(other.formula)
  if (classify(metal) === 'metal-active' && saltIons && solubility(saltIons.cation, saltIons.anion) === 'soluble') return {
    ru: 'Металл реагирует с водой.',
    uz: "Metall suv bilan ta'sirlashadi.",
  }
  if (exchangeHasOnlySolubleProducts(pair)) return {
    ru: 'Все возможные продукты растворимы: осадок, газ или вода не образуются, поэтому реакция не идёт.',
    uz: "Hosil bo'lishi mumkin bo'lgan barcha mahsulotlar eruvchan: cho'kma, gaz yoki suv hosil bo'lmaydi, shu sababli reaksiya bormaydi.",
  }
}
