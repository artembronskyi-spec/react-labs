import { setupWorker } from 'msw/browser'
import { handlers } from './handlers'

// Навчальний сервер у браузері. Mock Service Worker (MSW) реєструє Service
// Worker — скрипт /mockServiceWorker.js, який віддає плагін msw/vite з
// vite.config.ts. Service Worker перехоплює запити сторінки до /api/… і
// передає їх обробникам з handlers.ts, а відповіді повертає сторінці так,
// ніби їх надіслав сервер. Тому запити видно у вкладці Network.
//
// Справжній застосунок вмикає MSW лише в режимі розробки, а в збірці
// надсилає запити справжньому серверу. У цієї роботи іншого сервера немає,
// тож навчальний сервер працює й у збірці на Vercel.
const worker = setupWorker(...handlers)

export function startServer() {
  return worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    // Запити, на які обробника немає (код сторінки, стилі), ідуть далі без
    // попереджень у консолі.
    onUnhandledFrame: 'bypass',
  })
}
