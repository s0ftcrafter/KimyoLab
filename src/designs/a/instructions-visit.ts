const instructionsSeenKey = 'kimyolab-instructions-seen'

export function shouldShowInstructions(): boolean {
  try {
    return localStorage.getItem(instructionsSeenKey) !== '1'
  } catch {
    return true
  }
}

export function markInstructionsSeen(): void {
  try {
    localStorage.setItem(instructionsSeenKey, '1')
  } catch {
    return
  }
}
