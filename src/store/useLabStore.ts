import { create } from 'zustand'
import type { Lang } from '../i18n'

interface LabState {
  language: Lang
  setLanguage: (language: Lang) => void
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
