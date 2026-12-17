import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Financing from './components/Financing.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Financing />
  </StrictMode>,
)
