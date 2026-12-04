import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/store/themeStore'
import 'katex/dist/katex.min.css'
import './index.css'
import './styles/lucian-tokens.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
