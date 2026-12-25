import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './shared/estilos/plataforma.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
