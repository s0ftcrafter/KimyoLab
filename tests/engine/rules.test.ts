import { describe, expect, it } from 'vitest'
import { react, reactByRules } from '../../src/engine'

const cases: [string, string, string | null][] = [
  ['Na', 'h2o', '2Na + 2H₂O → 2NaOH + H₂↑'],
  ['K', 'h2o', '2K + 2H₂O → 2KOH + H₂↑'],
  ['Li', 'h2o', '2Li + 2H₂O → 2LiOH + H₂↑'],
  ['Ca', 'h2o', 'Ca + 2H₂O → Ca(OH)₂ + H₂↑'],
  ['Ba', 'h2o', 'Ba + 2H₂O → Ba(OH)₂ + H₂↑'],
  ['Cu', 'h2o', null],
  ['Fe', 'h2o', null],

  ['hcl', 'naoh', 'NaOH + HCl → NaCl + H₂O'],
  ['h2so4', 'naoh', '2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O'],
  ['h3po4', 'naoh', '3NaOH + H₃PO₄ → Na₃PO₄ + 3H₂O'],
  ['h2so4', 'baoh2', 'Ba(OH)₂ + H₂SO₄ → BaSO₄↓ + 2H₂O'],
  ['hcl', 'cuoh2', 'Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O'],
  ['hno3', 'feoh3', 'Fe(OH)₃ + 3HNO₃ → Fe(NO₃)₃ + 3H₂O'],
  ['naoh', 'aloh3', 'Al(OH)₃ + NaOH → NaAlO₂ + 2H₂O'],
  ['naoh', 'znoh2', 'Zn(OH)₂ + 2NaOH → Na₂ZnO₂ + 2H₂O'],

  ['Zn', 'hcl', 'Zn + 2HCl → ZnCl₂ + H₂↑'],
  ['Mg', 'h2so4', 'Mg + H₂SO₄ → MgSO₄ + H₂↑'],
  ['Al', 'hcl', '2Al + 6HCl → 2AlCl₃ + 3H₂↑'],
  ['Fe', 'hcl', 'Fe + 2HCl → FeCl₂ + H₂↑'],
  ['Cr', 'hcl', 'Cr + 2HCl → CrCl₂ + H₂↑'],
  ['Mn', 'hbr', 'Mn + 2HBr → MnBr₂ + H₂↑'],
  ['Sn', 'hi', 'Sn + 2HI → SnI₂ + H₂↑'],
  ['Na', 'hcl', '2Na + 2HCl → 2NaCl + H₂↑'],
  ['Cu', 'hcl', null],
  ['Ag', 'hcl', null],
  ['Pb', 'hcl', null],
  ['Pb', 'h2so4', null],
  ['Zn', 'hno3', null],
  ['Zn', 'hf', null],
  ['Zn', 'h2s', null],

  ['Fe', 'cuso4', 'Fe + CuSO₄ → FeSO₄ + Cu'],
  ['Zn', 'cuso4', 'Zn + CuSO₄ → ZnSO₄ + Cu'],
  ['Cu', 'agno3', 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag'],
  ['Cu', 'feso4', null],
  ['Na', 'cuso4', null],
  ['Fe', 'znso4', null],
  ['Zn', 'agcl', null],
  ['H', 'cuso4', null],

  ['cuso4', 'naoh', 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄'],
  ['fecl3', 'naoh', 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl'],
  ['feso4', 'naoh', 'FeSO₄ + 2NaOH → Fe(OH)₂↓ + Na₂SO₄'],
  ['agno3', 'nacl', 'AgNO₃ + NaCl → AgCl↓ + NaNO₃'],
  ['agno3', 'kbr', 'AgNO₃ + KBr → AgBr↓ + KNO₃'],
  ['agno3', 'ki', 'AgNO₃ + KI → AgI↓ + KNO₃'],
  ['bacl2', 'na2so4', 'BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl'],
  ['bacl2', 'h2so4', 'BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl'],
  ['pbno32', 'ki', 'Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃'],
  ['na2co3', 'hcl', 'Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑'],
  ['caco3', 'hcl', 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑'],
  ['na2s', 'hcl', 'Na₂S + 2HCl → 2NaCl + H₂S↑'],
  ['na2so3', 'h2so4', 'Na₂SO₃ + H₂SO₄ → Na₂SO₄ + SO₂↑ + H₂O'],
  ['nh4cl', 'naoh', 'NH₄Cl + NaOH → NaCl + NH₃↑ + H₂O'],
  ['na2sio3', 'hcl', 'Na₂SiO₃ + 2HCl → 2NaCl + H₂SiO₃↓'],
  ['agno3', 'naoh', '2AgNO₃ + 2NaOH → Ag₂O↓ + 2NaNO₃ + H₂O'],
  ['nacl', 'kno3', null],
  ['cuso4', 'nacl', null],
  ['na2co3', 'cacl2', 'CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl'],
  ['na3po4', 'cacl2', '3CaCl₂ + 2Na₃PO₄ → Ca₃(PO₄)₂↓ + 6NaCl'],
  ['alcl3', 'naoh', 'AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl'],
  ['alcl3', 'na2co3', '2AlCl₃ + 3Na₂CO₃ + 3H₂O → 2Al(OH)₃↓ + 3CO₂↑ + 6NaCl'],
  ['fecl3', 'na2co3', '2FeCl₃ + 3Na₂CO₃ + 3H₂O → 2Fe(OH)₃↓ + 3CO₂↑ + 6NaCl'],
  ['alcl3', 'na2s', '2AlCl₃ + 3Na₂S + 6H₂O → 2Al(OH)₃↓ + 3H₂S↑ + 6NaCl'],
  ['cuso4', 'ki', null],
  ['cus', 'hcl', null],
  ['ch3coona', 'hcl', 'CH₃COONa + HCl → NaCl + CH₃COOH'],
  ['nahco3', 'hcl', 'NaHCO₃ + HCl → NaCl + CO₂↑ + H₂O'],
  ['nahco3', 'naoh', 'NaHCO₃ + NaOH → Na₂CO₃ + H₂O'],

  ['cao', 'h2o', 'CaO + H₂O → Ca(OH)₂'],
  ['na2o', 'h2o', 'Na₂O + H₂O → 2NaOH'],
  ['li2o', 'h2o', 'Li₂O + H₂O → 2LiOH'],
  ['k2o', 'h2o', 'K₂O + H₂O → 2KOH'],
  ['bao', 'h2o', 'BaO + H₂O → Ba(OH)₂'],
  ['co2', 'h2o', 'CO₂ + H₂O ⇌ H₂CO₃'],
  ['so2', 'h2o', 'SO₂ + H₂O → H₂SO₃'],
  ['so3', 'h2o', 'SO₃ + H₂O → H₂SO₄'],
  ['p2o5', 'h2o', 'P₂O₅ + 3H₂O → 2H₃PO₄'],
  ['cuo', 'h2o', null],
  ['sio2', 'h2o', null],
  ['mgo', 'h2o', null],
  ['zno', 'h2o', null],
  ['al2o3', 'h2o', null],
  ['fe2o3', 'h2o', null],
  ['no2', 'h2o', null],

  ['cuo', 'h2so4', 'CuO + H₂SO₄ → CuSO₄ + H₂O'],
  ['fe2o3', 'hcl', 'Fe₂O₃ + 6HCl → 2FeCl₃ + 3H₂O'],
  ['zno', 'hcl', 'ZnO + 2HCl → ZnCl₂ + H₂O'],
  ['zno', 'naoh', 'ZnO + 2NaOH → Na₂ZnO₂ + H₂O'],
  ['al2o3', 'naoh', 'Al₂O₃ + 2NaOH → 2NaAlO₂ + H₂O'],
  ['co2', 'naoh', 'CO₂ + 2NaOH → Na₂CO₃ + H₂O'],
  ['co2', 'caoh2', 'CO₂ + Ca(OH)₂ → CaCO₃↓ + H₂O'],
  ['so2', 'naoh', 'SO₂ + 2NaOH → Na₂SO₃ + H₂O'],
  ['so3', 'naoh', 'SO₃ + 2NaOH → Na₂SO₄ + H₂O'],
  ['p2o5', 'naoh', 'P₂O₅ + 6NaOH → 2Na₃PO₄ + 3H₂O'],
  ['cao', 'co2', 'CaO + CO₂ → CaCO₃'],
  ['sio2', 'hcl', null],

  ['Mg', 'O', '2Mg + O₂ —t°→ 2MgO'],
  ['Fe', 'Cl', '2Fe + 3Cl₂ —t°→ 2FeCl₃'],
  ['Fe', 'S', 'Fe + S —t°→ FeS'],
  ['Fe', 'O', '3Fe + 2O₂ —t°→ Fe₃O₄'],
  ['Cu', 'O', '2Cu + O₂ —t°→ 2CuO'],
  ['Cu', 'Cl', 'Cu + Cl₂ —t°→ CuCl₂'],
  ['Cu', 'S', 'Cu + S —t°→ CuS'],
  ['Na', 'Cl', '2Na + Cl₂ → 2NaCl'],
  ['Na', 'O', '2Na + O₂ → Na₂O₂'],
  ['K', 'O', 'K + O₂ → KO₂'],
  ['Li', 'O', '4Li + O₂ → 2Li₂O'],
  ['Al', 'O', '4Al + 3O₂ —t°→ 2Al₂O₃'],
  ['Zn', 'O', '2Zn + O₂ —t°→ 2ZnO'],
  ['Ca', 'O', '2Ca + O₂ —t°→ 2CaO'],
  ['C', 'O', 'C + O₂ —t°→ CO₂↑'],
  ['S', 'O', 'S + O₂ —t°→ SO₂↑'],
  ['P', 'O', '4P + 5O₂ —t°→ 2P₂O₅'],
  ['H', 'O', '2H₂ + O₂ —t°→ 2H₂O'],
  ['Fe', 'Br', '2Fe + 3Br₂ —t°→ 2FeBr₃'],
  ['Fe', 'I', 'Fe + I₂ —t°→ FeI₂'],
  ['Na', 'H', '2Na + H₂ —t°→ 2NaH'],
  ['K', 'H', '2K + H₂ —t°→ 2KH'],
  ['Ca', 'H', 'Ca + H₂ —t°→ CaH₂'],
  ['Au', 'O', null],
  ['Pt', 'O', null],
  ['Ag', 'O', null],
]

describe('school reaction rules', () => {
  it.each(cases)('%s + %s → %s', (first, second, equation) => {
    expect(reactByRules([first, second])?.equation ?? null).toBe(equation)
  })

  it.each([
    ['H', 'Cl', 'H₂ + Cl₂ —hν→ 2HCl', ['light'], 'хлороводород', 'vodorod xlorid'],
    ['H', 'Br', 'H₂ + Br₂ —t°→ 2HBr', ['heat'], 'бромоводород', 'vodorod bromid'],
    ['H', 'I', 'H₂ + I₂ —t°⇌ 2HI', ['heat'], 'иодоводород', 'vodorod yodid'],
    ['H', 'F', 'H₂ + F₂ → 2HF', [], 'фтороводород', 'vodorod ftorid'],
    ['H', 'S', 'H₂ + S —t°→ H₂S↑', ['heat'], 'сероводород', 'vodorod sulfid'],
    ['N', 'H', 'N₂ + 3H₂ —Fe, t°, p⇌ 2NH₃', ['heat', 'pressure', 'catalyst'], 'аммиак', 'ammiak'],
    ['C', 'H', 'C + 2H₂ —Ni, t°→ CH₄', ['heat', 'catalyst'], 'метан', 'metan'],
    ['Si', 'O', 'Si + O₂ —t°→ SiO₂', ['heat'], 'оксид кремния(IV)', 'kremniy(IV) oksid'],
    ['N', 'O', 'N₂ + O₂ —t°⇌ 2NO', ['heat'], 'оксид азота(II)', 'azot(II) oksid'],
    ['Li', 'N', '6Li + N₂ → 2Li₃N', [], 'нитрид лития', 'litiy nitrid'],
    ['Mg', 'N', '3Mg + N₂ —t°→ Mg₃N₂', ['heat'], 'нитрид магния', 'magniy nitrid'],
    ['Ca', 'N', '3Ca + N₂ —t°→ Ca₃N₂', ['heat'], 'нитрид кальция', 'kalsiy nitrid'],
    ['Au', 'Cl', '2Au + 3Cl₂ —t°→ 2AuCl₃', ['heat'], 'хлорид золота(III)', 'oltin(III) xlorid'],
  ] as const)('combines %s and %s with conditions and localized products', (first, second, equation, conditions, ru, uz) => {
    const result = react([first, second])
    expect(result).toMatchObject({ equation, conditions, source: 'rules' })
    expect(result.description.ru).toContain(ru)
    expect(result.description.uz).toContain(uz)
    expect(react([second, first])).toEqual(result)
  })

  it('describes initiation, pressure, catalysis and exceptional conditions', () => {
    expect(react(['Mg', 'N']).description).toMatchObject({
      ru: expect.stringContaining('Реакция идёт при нагревании.'),
      uz: expect.stringContaining('Reaksiya qizdirilganda boradi.'),
    })
    expect(react(['H', 'O']).description.uz).toContain('yondirilganda')
    expect(react(['H', 'Cl']).description.ru).toContain('на свету или при поджигании')
    expect(react(['N', 'O']).description).toMatchObject({
      ru: expect.stringContaining('только при очень высокой температуре'),
      uz: expect.stringContaining('faqat juda yuqori haroratda'),
    })
    expect(react(['N', 'H']).catalyst).toBe('Fe')
    expect(react(['C', 'H']).catalyst).toBe('Ni')
    expect(react(['N', 'H']).description.uz).toContain('yuqori bosimda va Fe katalizator ishtirokida')
    expect(react(['H', 'F']).effects).toContainEqual({ kind: 'vigorous' })
  })

  it.each([
    [['phenolphthalein', 'naoh'], '#e0218a', null],
    [['phenolphthalein', 'h2o'], null, null],
    [['litmus', 'hcl'], '#d62828', null],
    [['methylorange', 'h2o'], '#f39c12', null],
    [['methylorange', 'naoh'], '#f1c40f', null],
    [['litmus', 'nahco3'], '#1f5fbf', null],
    [['litmus', 'nh4cl'], '#d62828', null],
    [['phenolphthalein', 'hcl', 'naoh'], null, 'NaOH + HCl → NaCl + H₂O'],
    [['phenolphthalein', 'hcl', 'naoh', 'naoh'], '#e0218a', 'NaOH + HCl → NaCl + H₂O'],
    [['litmus', 'h2so4', 'naoh'], '#d62828', '2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O'],
    [['litmus', 'h2so4', 'naoh', 'naoh'], '#8e44ad', '2NaOH + H₂SO₄ → Na₂SO₄ + 2H₂O'],
    [['litmus', 'ch3cooh', 'naoh'], '#1f5fbf', 'NaOH + CH₃COOH → CH₃COONa + H₂O'],
    [['litmus', 'co2', 'h2o'], '#d62828', 'CO₂ + H₂O ⇌ H₂CO₃'],
  ] as const)('colors %j', (ids, solutionColor, equation) => {
    const result = reactByRules(ids)!
    expect(result).toMatchObject({ equation, solutionColor, source: 'rules' })
    expect(result.effects.filter(({ kind }) => kind === 'color')).toEqual(
      solutionColor === null ? [] : [{ kind: 'color', to: solutionColor }],
    )
  })

  it('describes the products using their catalog names and precipitate colors', () => {
    expect(reactByRules(['cuso4', 'naoh'])?.description).toMatchObject({
      ru: expect.stringContaining('голубой осадок (гидроксид меди(II))'),
      uz: expect.stringContaining("mis(II) gidroksidning havorang cho'kmasi"),
    })
    expect(reactByRules(['Na', 'h2o'])?.description).toMatchObject({
      ru: 'Образуется гидроксид натрия. Выделяется газ (водород).',
      uz: "Natijada natriy gidroksid hosil bo'ladi. Gaz ajralib chiqadi (vodorod).",
    })
    expect(reactByRules(['Fe', 'O'])?.description).toEqual({
      ru: 'После поджигания железная вата ярко искрит. Образуется железная окалина (Fe3O4). Реакция идёт при поджигании.',
      uz: "Mayda temir tolalari yoqilganda yorqin uchqunlar sochiladi. Natijada temir kuyindisi (Fe3O4) hosil bo'ladi. Reaksiya yondirilganda boradi.",
    })
    expect(reactByRules(['agno3', 'kbr'])?.description.ru).toContain('кремовый осадок (бромид серебра)')
  })

  it.each([
    [['caoh2', 'ch3cooh'], 'Ca(CH3COO)2', 'ацетат кальция', 'kalsiy asetat'],
    [['Al', 'S'], 'Al2S3', 'сульфид алюминия', 'alyuminiy sulfid'],
    [['Na', 'H'], 'NaH', 'гидрид натрия', 'natriy gidrid'],
    [['Ca', 'H'], 'CaH2', 'гидрид кальция', 'kalsiy gidrid'],
    [['Fe', 'Cl'], 'FeCl3', 'хлорид железа(III)', 'temir(III) xlorid'],
    [['Fe', 'Br'], 'FeBr3', 'бромид железа(III)', 'temir(III) bromid'],
  ] as const)('names the ionic product of %j', (ids, formula, ru, uz) => {
    const result = reactByRules(ids)!
    expect(result.products).toContain(formula)
    expect(result.description.ru).toContain(`Образуется ${ru}.`)
    expect(result.description.uz).toContain(`Natijada ${uz} hosil bo'ladi.`)
  })

  it.each([
    ['Cl', 'kbr', 'Cl₂ + 2KBr → 2KCl + Br₂', '#e8a33d'],
    ['Cl', 'ki', 'Cl₂ + 2KI → 2KCl + I₂', '#8b4513'],
    ['Br', 'ki', 'Br₂ + 2KI → 2KBr + I₂', '#8b4513'],
    ['Cl', 'nabr', 'Cl₂ + 2NaBr → 2NaCl + Br₂', '#e8a33d'],
  ])('displaces the halide in %s + %s', (halogen, salt, equation, solutionColor) => {
    const result = reactByRules([halogen, salt])
    expect(result).toMatchObject({
      type: 'displacement', ruleId: 'halogen-displacement', equation, solutionColor,
      effects: [{ kind: 'color', to: solutionColor }],
    })
    expect(reactByRules([salt, halogen])).toEqual(result)
  })

  it.each([['Br', 'kcl'], ['I', 'kbr'], ['Cl', 'agi'], ['F', 'kbr'], ['Cl', 'naf']])(
    'skips halogen displacement for %s + %s',
    (halogen, salt) => expect(reactByRules([halogen, salt])).toBeNull(),
  )

  it.each(['Fe', 'Cu'])('adds smoke for %s + Cl₂', (metal) => {
    expect(reactByRules([metal, 'Cl'])?.effects).toContainEqual({ kind: 'smoke' })
  })

  it('shows only a glow for hydrogen combustion', () => {
    expect(reactByRules(['H', 'O'])?.effects).toEqual([{ kind: 'glow' }])
  })

  it('shows the blue flame of burning sulfur', () => {
    const sulfur = reactByRules(['S', 'O'])
    expect(sulfur?.description.ru).toContain('синим пламенем')
    expect(sulfur?.effects).toContainEqual({ kind: 'flame' })
    expect(sulfur?.effects).not.toContainEqual({ kind: 'smoke' })
    expect(reactByRules(['Fe', 'O'])?.effects).toEqual([{ kind: 'glow' }])
  })

  it.each([
    ['cuo', 'h2so4'], ['fe2o3', 'hcl'], ['zno', 'hcl'], ['cuoh2', 'hcl'], ['feoh3', 'hno3'],
  ])('shows %s dissolving in %s', (solid, acid) => {
    expect(reactByRules([solid, acid])?.effects).toContainEqual({ kind: 'dissolve' })
  })

  it.each(['hno3-conc', 'h2so4-conc'])('does not evolve hydrogen from %s', (acid) => {
    expect(reactByRules(['Zn', acid])).toBeNull()
  })
})
