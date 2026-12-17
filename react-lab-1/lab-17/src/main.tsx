import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import './index.css'

// Запускаємо навчальний сервер до рендера застосунку (server/browser.ts): без
// нього сторінка не отримає відповідей на /api від навчального сервера. Потім
// рендеримо <App /> у елемент #root.
async function start() {
  const { startServer } = await import('../server/browser')
  await startServer()
  const root = document.getElementById('root')
  if (root === null) {
    throw new Error('Не знайдено елемент #root')
  }
  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

start()
