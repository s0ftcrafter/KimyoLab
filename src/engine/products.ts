import gasesData from '../data/rules/gases.json'
import type { GasInfo, LocalizedText } from '../types/chemistry'
import { ions, ionsForFormula, solubilityEntry } from './ions'
import { substanceByFormula } from './substances'
import type { ReactionType, RuleResult } from './types'

export const gases = gasesData as Record<string, GasInfo>

const names: Record<string, LocalizedText> = {
  H2CO3: { ru: 'Угольная кислота', uz: 'Karbonat kislota' },
  H2SO3: { ru: 'Сернистая кислота', uz: 'Sulfit kislota' },
  H2SiO3: { ru: 'Кремниевая кислота', uz: 'Silikat kislota' },
  Ag2O: { ru: 'Оксид серебра(I)', uz: 'Kumush(I) oksid' },
  Fe3O4: { ru: 'Железная окалина (Fe3O4)', uz: 'Temir kuyindisi (Fe3O4)' },
  NaAlO2: { ru: 'Алюминат натрия', uz: 'Natriy alyuminat' },
  Na2ZnO2: { ru: 'Цинкат натрия', uz: 'Natriy sinkat' },
  Li3N: { ru: 'Нитрид лития', uz: 'Litiy nitrid' },
  Mg3N2: { ru: 'Нитрид магния', uz: 'Magniy nitrid' },
  Ca3N2: { ru: 'Нитрид кальция', uz: 'Kalsiy nitrid' },
  AuCl3: { ru: 'Хлорид золота(III)', uz: 'Oltin(III) xlorid' },
  CH4: { ru: 'Метан', uz: 'Metan' },
  Na2O2: { ru: 'Пероксид натрия', uz: 'Natriy peroksid' },
  KO2: { ru: 'Супероксид калия', uz: 'Kaliy superoksid' },
  RbO2: { ru: 'Супероксид рубидия', uz: 'Rubidiy superoksid' },
  CsO2: { ru: 'Супероксид цезия', uz: 'Seziy superoksid' },
}

const hydrogenHalideNames: Record<string, LocalizedText> = {
  HCl: gases.HCl.name,
  HBr: { ru: 'Бромоводород', uz: 'Vodorod bromid' },
  HI: { ru: 'Иодоводород', uz: 'Vodorod yodid' },
  HF: { ru: 'Фтороводород', uz: 'Vodorod ftorid' },
}

const white = { ru: 'белый', uz: 'oq' }
const darkGreen = { ru: 'серо-зелёный', uz: 'kulrang-yashil' }
const paleGreen = { ru: 'бледно-зелёный', uz: 'och yashil' }
const green = { ru: 'зелёный', uz: 'yashil' }
const cream = { ru: 'кремовый', uz: 'qaymoqrang' }
const paleYellow = { ru: 'бледно-жёлтый', uz: 'och sariq' }
const yellow = { ru: 'жёлтый', uz: 'sariq' }
const pink = { ru: 'бледно-розовый', uz: 'och pushti' }
const brown = { ru: 'бурый', uz: "qo'ng'ir" }

const colorWords: Record<string, LocalizedText> = {
  '#ffffff': white,
  '#667963': darkGreen, '#63866f': darkGreen,
  '#6b8e5a': green, '#6ca75d': green, '#8aae79': green,
  '#b3c2a8': paleGreen, '#d5dbc4': paleGreen, '#a7af85': paleGreen, '#9fb794': paleGreen,
  '#8eb3a4': darkGreen, '#ecf0e9': white,
  '#eadfc3': cream, '#f2e9cd': cream, '#f5f0b0': cream, '#efecdd': cream,
  '#f0e050': paleYellow, '#e7db8b': paleYellow, '#e4cd72': paleYellow,
  '#f0d000': yellow, '#ffd700': { ru: 'ярко-жёлтый', uz: 'yorqin sariq' },
  '#f1e1e2': pink, '#d8a68e': pink, '#f7eef0': pink, '#e7b5b8': pink, '#e3b7b5': pink, '#d88ea9': pink,
  '#7398bc': { ru: 'синий', uz: "ko'k" }, '#97649f': { ru: 'фиолетовый', uz: 'binafsha' },
  '#4fa3d9': { ru: 'голубой', uz: 'havorang' }, '#5c9cbd': { ru: 'голубой', uz: 'havorang' },
  '#8b4513': brown, '#64402d': brown, '#543425': { ru: 'тёмно-бурый', uz: "to'q qo'ng'ir" },
  '#171717': { ru: 'чёрный', uz: 'qora' }, '#e05237': { ru: 'красный', uz: 'qizil' },
}

export function precipitateColor(formula: string): string {
  const pair = formula === 'Ag2O' ? { cation: 'Ag^+', anion: 'OH^-' } : ionsForFormula(formula)
  const fromTable = pair && solubilityEntry(pair.cation, pair.anion).precipitateColor
  return fromTable || substanceByFormula(formula)?.color || '#ffffff'
}

function productName(formula: string): LocalizedText {
  const listed = substanceByFormula(formula)?.name ?? names[formula] ?? gases[formula]?.name
  if (listed) return listed
  const pair = ionsForFormula(formula)
  if (!pair) return { ru: formula, uz: formula }
  const cation = ions[pair.cation].name
  const anion = ions[pair.anion].name
  return {
    ru: `${anion.ru.replace(/-ион$/, '')} ${cation.ru.replace(/^Ион /, '')}`,
    uz: `${cation.uz.replace(/ ioni$/, '')} ${lowercaseFirst(anion.uz.replace(/ ioni$/, ''))}`,
  }
}

function lowercaseFirst(name: string): string {
  return name.slice(0, 1).toLowerCase() + name.slice(1)
}

export function reaction(
  reactants: string[],
  products: string[],
  type: ReactionType,
  { aqueous = false, markGas = true, ...options }: Pick<RuleResult,
    'aqueous' | 'reversible' | 'dissolves' | 'conditions' | 'catalyst' | 'conditionDescription' | 'vigorous'>
    & { markGas?: boolean } = {},
): RuleResult {
  const marks: RuleResult['marks'] = {}
  const observations = products.map((formula): LocalizedText => {
    const listed = (!aqueous && hydrogenHalideNames[formula]) || productName(formula)
    const name = {
      ru: listed.ru.startsWith(formula) ? listed.ru : lowercaseFirst(listed.ru),
      uz: listed.uz.startsWith(formula) ? listed.uz : lowercaseFirst(listed.uz),
    }
    const pair = aqueous ? ionsForFormula(formula) : null
    if (aqueous && (formula === 'Ag2O' || (pair && solubilityEntry(pair.cation, pair.anion).solubility === 'insoluble'))) {
      marks[formula] = '↓'
      const color = colorWords[precipitateColor(formula)]
      return {
        ru: `Выпадает ${color ? `${color.ru} ` : ''}осадок (${name.ru}).`,
        uz: `Eritmada ${name.uz}ning ${color ? `${color.uz} ` : ''}cho'kmasi hosil bo'ladi.`,
      }
    }
    if (markGas && Object.hasOwn(gases, formula) && !(aqueous && formula === 'HCl')) {
      marks[formula] = '↑'
      const gas = gases[formula].name
      return { ru: `Выделяется газ (${lowercaseFirst(gas.ru)}).`, uz: `Gaz ajralib chiqadi (${lowercaseFirst(gas.uz)}).` }
    }
    return { ru: `Образуется ${name.ru}.`, uz: `Natijada ${name.uz} hosil bo'ladi.` }
  })
  return {
    reactants, products, marks, type, aqueous, ...options,
    description: {
      ru: observations.map(({ ru }) => ru).join(' '),
      uz: observations.map(({ uz }) => uz).join(' '),
    },
  }
}
