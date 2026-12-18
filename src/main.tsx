import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './lab/e2e'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
