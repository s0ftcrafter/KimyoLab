const trailingMarks = /(?:\s*(?:\((?:aq|s|l|g)\)|[↑↓]))+$/
const trailingCharge = /\^([1-9]\d*)?([+-])$/
const subscripts = '₀₁₂₃₄₅₆₇₈₉'
const maxSafeInteger = BigInt(Number.MAX_SAFE_INTEGER)

function splitFormula(input: string) {
  const text = input.trim()
  const unmarked = text.replace(trailingMarks, '')
  const charge = trailingCharge.exec(unmarked)
  const formula = (charge ? unmarked.slice(0, charge.index) : unmarked)
    .replace(trailingMarks, '')
    .trimEnd()

  return { formula, charge, suffix: text.slice(formula.length) }
}

function addCounts(total: Map<string, bigint>, counts: Map<string, bigint>, multiplier: bigint) {
  for (const [symbol, count] of counts) {
    total.set(symbol, (total.get(symbol) ?? 0n) + count * multiplier)
  }
}

function parsePart(part: string) {
  let position = 0
  const element = /[A-Z][a-z]?/y
  const digits = /\d+/y

  function readMultiplier(): bigint {
    digits.lastIndex = position
    const match = digits.exec(part)
    if (!match) return 1n

    position = digits.lastIndex
    const multiplier = BigInt(match[0])
    if (multiplier === 0n) throw new Error(`Zero multiplier in formula part "${part}"`)
    return multiplier
  }

  function readGroup(closing?: string): Map<string, bigint> {
    const counts = new Map<string, bigint>()

    while (position < part.length) {
      const token = part[position]
      if (token === closing) break
      if (token === ')' || token === ']') {
        throw new Error(`Unbalanced parentheses or brackets in formula part "${part}"`)
      }

      if (token === '(' || token === '[') {
        position++
        const group = readGroup(token === '(' ? ')' : ']')
        addCounts(counts, group, readMultiplier())
        continue
      }

      element.lastIndex = position
      const symbol = element.exec(part)?.[0]
      if (!symbol) {
        throw new Error(`Unexpected token "${token}" at position ${position + 1} in formula part "${part}"`)
      }

      position = element.lastIndex
      counts.set(symbol, (counts.get(symbol) ?? 0n) + readMultiplier())
    }

    if (closing) {
      if (position === part.length) {
        throw new Error(`Missing closing "${closing}" in formula part "${part}"`)
      }
      position++
    }
    if (counts.size === 0) throw new Error(`Empty formula part or group in "${part}"`)
    return counts
  }

  const multiplier = readMultiplier()
  return { counts: readGroup(), multiplier }
}

function parseCounts(formula: string): Record<string, number> {
  const total = new Map<string, bigint>()
  for (const part of formula.split(/[·*.]/)) {
    const { counts, multiplier } = parsePart(part.trim())
    addCounts(total, counts, multiplier)
  }

  return Object.fromEntries(Array.from(total, ([symbol, count]) => {
    if (count > maxSafeInteger) throw new RangeError(`Atom count for ${symbol} is too large in formula "${formula}"`)
    return [symbol, Number(count)]
  }))
}

export function parseFormula(formula: string): Record<string, number> {
  return parseCounts(splitFormula(formula).formula)
}

export function parseIon(ion: string): { formula: string; charge: number; counts: Record<string, number> } {
  const { formula, charge } = splitFormula(ion)
  if (!charge) throw new Error(`Expected a charge such as ^+ or ^2- in ion "${ion}"`)

  const magnitude = BigInt(charge[1] ?? '1')
  if (magnitude > maxSafeInteger) throw new RangeError(`Charge is too large in ion "${ion}"`)

  return {
    formula,
    charge: Number(charge[2] === '-' ? -magnitude : magnitude),
    counts: parseCounts(formula),
  }
}

export function formatFormula(input: string): string {
  const { formula, suffix } = splitFormula(input)
  const formatted = formula.replace(/([A-Za-z)\]])(\d+)/g, (_, preceding: string, digits: string) =>
    preceding + digits.replace(/\d/g, (digit) => subscripts[Number(digit)]),
  )
  return formatted + suffix
}
