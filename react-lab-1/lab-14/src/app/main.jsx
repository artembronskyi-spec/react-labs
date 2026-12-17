import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

// Спершу запускається навчальний сервер (server/browser.js): без нього на
// запити сайту до /api не було б кому відповісти. Потім <App />
// рендериться в елемент #root, як у попередніх роботах. App.jsx теж
// завантажується лише після запуску сервера: createBrowserRouter у ньому
// одразу запускає loader-и першої сторінки (§4.9), і їхні запити мають
// дійти до навчального сервера.
async function start() {
  const { startServer } = await import('../../server/browser.js')
  await startServer()
  const { default: App } = await import('./App.jsx')
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}

start()
