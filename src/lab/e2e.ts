import { useLabStore } from '../store/useLabStore'

type LabState = ReturnType<typeof useLabStore.getState>

declare global {
  interface Window {
    __kimyolab?: {
      add: LabState['addToFlask']
      clear: LabState['clearFlask']
      setLanguage: LabState['setLanguage']
    }
  }
}

if (import.meta.env.DEV || new URLSearchParams(window.location.search).get('e2e') === '1') {
  const { addToFlask, clearFlask, setLanguage } = useLabStore.getState()
  window.__kimyolab = { add: addToFlask, clear: clearFlask, setLanguage }
}
