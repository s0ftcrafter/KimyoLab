import { formatFormula, parseFormula, parseIon } from './parse'
import type { ReactionConditions } from './types'

function gcd(a: bigint, b: bigint): bigint {
  if (a < 0n) a = -a
  if (b < 0n) b = -b
  while (b !== 0n) {
    const remainder = a % b
    a = b
    b = remainder
  }
  return a
}

class Fraction {
  readonly numerator: bigint
  readonly denominator: bigint

  constructor(numerator: bigint, denominator = 1n) {
    const divisor = gcd(numerator, denominator) * (denominator < 0n ? -1n : 1n)
    this.numerator = numerator / divisor
    this.denominator = denominator / divisor
  }

  subtract(other: Fraction): Fraction {
    return new Fraction(
      this.numerator * other.denominator - other.numerator * this.denominator,
      this.denominator * other.denominator,
    )
  }

  multiply(other: Fraction): Fraction {
    return new Fraction(this.numerator * other.numerator, this.denominator * other.denominator)
  }

  divide(other: Fraction): Fraction {
    return new Fraction(this.numerator * other.denominator, this.denominator * other.numerator)
  }
}

function buildMatrix(reactants: string[], products: string[], charges = false): bigint[][] {
  const species = [...reactants, ...products].map((formula, index) => {
    const ion = charges && formula.includes('^') ? parseIon(formula) : null
    return {
      sign: index < reactants.length ? 1n : -1n,
      counts: ion?.counts ?? parseFormula(formula),
      charge: ion?.charge ?? 0,
    }
  })
  const symbols = new Set(species.flatMap(({ counts }) => Object.keys(counts)))
  const matrix = Array.from(symbols, (symbol) =>
    species.map(({ counts, sign }) => BigInt(counts[symbol] ?? 0) * sign),
  )

  if (charges) matrix.push(species.map(({ charge, sign }) => BigInt(charge) * sign))
  return matrix
}

function reduceMatrix(matrix: Fraction[][], columns: number): number[] {
  const pivots: number[] = []

  for (let column = 0; column < columns; column++) {
    const pivotRow = pivots.length
    const row = matrix.findIndex((values, index) => index >= pivotRow && values[column].numerator !== 0n)
    if (row === -1) continue

    const pivot = matrix[row][column]
    const normalized = matrix[row].map((value) => value.divide(pivot))
    matrix[row] = matrix[pivotRow]
    matrix[pivotRow] = normalized

    for (let index = 0; index < matrix.length; index++) {
      const factor = matrix[index][column]
      if (index === pivotRow || factor.numerator === 0n) continue
      matrix[index] = matrix[index].map((value, col) => value.subtract(normalized[col].multiply(factor)))
    }

    pivots.push(column)
  }

  return pivots
}

export function balance(reactants: string[], products: string[], options?: { charges?: boolean }): number[] | null {
  if (reactants.length === 0 || products.length === 0) return null

  const columns = reactants.length + products.length
  const matrix = buildMatrix(reactants, products, options?.charges)
    .map((row) => row.map((value) => new Fraction(value)))
  const pivots = reduceMatrix(matrix, columns)
  if (columns - pivots.length !== 1) return null

  const solution = Array<Fraction>(columns).fill(new Fraction(1n))
  const freeColumn = solution.findIndex((_, column) => !pivots.includes(column))
  for (const [row, column] of pivots.entries()) {
    const value = matrix[row][freeColumn]
    solution[column] = new Fraction(-value.numerator, value.denominator)
  }
  if (solution.some(({ numerator }) => numerator <= 0n)) return null

  const commonDenominator = solution.reduce(
    (total, { denominator }) => total / gcd(total, denominator) * denominator,
    1n,
  )
  const integers = solution.map(({ numerator, denominator }) => numerator * (commonDenominator / denominator))
  const commonDivisor = integers.reduce(gcd)

  return integers.map((value) => {
    const coefficient = value / commonDivisor
    if (coefficient > BigInt(Number.MAX_SAFE_INTEGER)) throw new RangeError('Balanced coefficient is too large')
    return Number(coefficient)
  })
}

export function isBalanced(reactants: string[], products: string[], coeffs: number[]): boolean {
  if (reactants.length === 0 || products.length === 0 || coeffs.length !== reactants.length + products.length) {
    return false
  }
  if (!Array.from(coeffs).every((coefficient) => Number.isSafeInteger(coefficient) && coefficient > 0)) return false

  const coefficients = coeffs.map((coefficient) => BigInt(coefficient))
  return buildMatrix(reactants, products).every((row) =>
    row.reduce((total, count, index) => total + count * coefficients[index], 0n) === 0n,
  )
}

export function formatEquation(
  reactants: string[],
  products: string[],
  coeffs: number[],
  marks?: Record<string, '↑' | '↓'>,
  { conditions = [], catalyst, reversible = false }: Partial<ReactionConditions> & { reversible?: boolean } = {},
): string {
  function formatSide(species: string[], offset: number) {
    return species.map((formula, index) => {
      const coefficient = coeffs[index + offset]
      const prefix = coefficient === 1 ? '' : coefficient
      return `${prefix}${formatFormula(formula)}${marks?.[formula] ?? ''}`
    }).join(' + ')
  }

  const labels = [
    conditions.includes('catalyst') && (catalyst ? formatFormula(catalyst) : 'kat.'),
    (conditions.includes('heat') || conditions.includes('ignition')) && 't°',
    conditions.includes('pressure') && 'p',
    conditions.includes('light') && 'hν',
  ].filter(Boolean)
  const arrow = `${labels.length ? `—${labels.join(', ')}` : ''}${reversible ? '⇌' : '→'}`
  return `${formatSide(reactants, 0)} ${arrow} ${formatSide(products, reactants.length)}`
}
