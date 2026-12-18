import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { react, resolveSubstance, type ReactionResult } from '../engine'
import type { Lang } from '../i18n'

export const MAX_FLASK_SUBSTANCES = 4
const REAGENT_STAGGER_MS = 260

interface LabState {
  language: Lang
  flask: string[]
  selectedSubstance: string | null
  lastResult: ReactionResult | null
  reactionKey: number
  simplifiedAnimations: boolean
  setLanguage: (language: Lang) => void
  addToFlask: (id: string) => void
  removeFromFlask: (id: string) => void
  clearFlask: () => void
  runReaction: (ids: readonly string[]) => Promise<void>
  selectSubstance: (id: string | null) => void
  toggleSimplified: () => void
}

export const useLabStore = create<LabState>()(
  persist(
    (set, get) => ({
      language: 'ru',
      flask: [],
      selectedSubstance: null,
      lastResult: null,
      reactionKey: 0,
      simplifiedAnimations: false,
      setLanguage: (language) => set({ language }),
      addToFlask: (id) => set((state) => {
        if (state.flask.length >= MAX_FLASK_SUBSTANCES || state.flask.includes(id) || !resolveSubstance(id)) {
          return state
        }

        const flask = [...state.flask, id]
        return { flask, lastResult: react(flask), reactionKey: state.reactionKey + 1 }
      }),
      removeFromFlask: (id) => set((state) => {
        if (!state.flask.includes(id)) return state

        const flask = state.flask.filter((entry) => entry !== id)
        if (flask.length === 0) return { flask, lastResult: null }

        return { flask, lastResult: react(flask), reactionKey: state.reactionKey + 1 }
      }),
      clearFlask: () => set({ flask: [], lastResult: null }),
      runReaction: async (ids) => {
        if (ids.length > MAX_FLASK_SUBSTANCES || new Set(ids).size !== ids.length
          || ids.some((id) => !resolveSubstance(id))) return

        const { addToFlask, clearFlask } = get()
        clearFlask()
        let flask = get().flask
        for (const id of ids) {
          if (flask.length) {
            await new Promise<void>((resolve) => setTimeout(resolve, REAGENT_STAGGER_MS))
            if (get().flask !== flask) return
          }
          addToFlask(id)
          flask = get().flask
        }
      },
      selectSubstance: (selectedSubstance) => set({ selectedSubstance }),
      toggleSimplified: () => set((state) => ({ simplifiedAnimations: !state.simplifiedAnimations })),
    }),
    {
      name: 'kimyolab-preferences',
      partialize: ({ language, simplifiedAnimations }) => ({ language, simplifiedAnimations }),
    },
  ),
)
