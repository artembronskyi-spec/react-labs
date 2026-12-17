import { setupWorker } from 'msw/browser'
import { handlers } from './handlers.js'

// Навчальний сервер у браузері. Mock Service Worker (MSW) реєструє Service
// Worker — скрипт /mockServiceWorker.js, який віддає плагін msw/vite з
// vite.config.js. Service Worker перехоплює запити сторінки до /api/… і
// передає їх обробникам з handlers.js, а відповіді повертає сторінці так,
// ніби їх надіслав сервер. Тому запити видно у вкладці Network, і fetch та
// Axios надсилають їх однаково.
//
// Справжній застосунок вмикає MSW лише в режимі розробки (документація MSW
// радить саме так), а в збірці надсилає запити справжньому серверу. У цієї
// роботи іншого сервера немає, тож навчальний сервер працює й у збірці на
// Vercel. main.jsx завантажує цей файл через import(), тож у збірці він
// окремий файл (browser-….js) і не збільшує основного файлу сайту.
const worker = setupWorker(...handlers)

export function startServer() {
  return worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    // Запити, на які обробника немає (код сторінок, стилі), ідуть далі без
    // попереджень у консолі.
    onUnhandledFrame: 'bypass',
  })
}
