import { elements, periodicPosition } from '../../lab/catalog'

export const positionedElements = elements.map((element) => ({ ...element, ...periodicPosition(element) }))
export type PositionedElement = typeof positionedElements[number]

const cells = new Map(positionedElements.map((element) => [`${element.row}:${element.col}`, element]))
const directions = new Map([
  ['ArrowLeft', [0, -1]], ['ArrowRight', [0, 1]], ['ArrowUp', [-1, 0]], ['ArrowDown', [1, 0]],
])

export function elementInDirection(element: PositionedElement, direction: string) {
  const step = directions.get(direction)
  if (!step) return undefined
  const [rowStep, colStep] = step
  for (let row = element.row + rowStep, col = element.col + colStep;
    row >= 1 && row <= 10 && col >= 1 && col <= 18;
    row += rowStep, col += colStep) {
    const neighbor = cells.get(`${row}:${col}`)
    if (neighbor) return neighbor
  }
}
