import { create } from 'zustand'

type Language = 'ru' | 'uz'

interface LabState {
  language: Language
  setLanguage: (language: Language) => void
  flaskContents: string[]
  addToFlask: (id: string) => void
  clearFlask: () => void
}

export const useLabStore = create<LabState>((set) => ({
  language: 'ru',
  setLanguage: (language) => set({ language }),
  flaskContents: [],
  addToFlask: (id) =>
    set((state) => ({ flaskContents: [...state.flaskContents, id] })),
  clearFlask: () => set({ flaskContents: [] }),
}))
