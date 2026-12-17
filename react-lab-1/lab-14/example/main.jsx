import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './example.css'
import { startServer } from './server.js'

// Спершу запускається навчальний сервер блогу, потім рендериться блог.
startServer().then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
