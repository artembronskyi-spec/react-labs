import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

// Спершу запускається навчальний сервер (server/browser.ts): без нього на
// запити до /api не було б кому відповісти. Потім <App /> рендериться в
// елемент #root.
async function start() {
  const { startServer } = await import('../server/browser')
  await startServer()
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

start()
