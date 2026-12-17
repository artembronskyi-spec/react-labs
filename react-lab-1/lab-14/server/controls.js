// Перемикачі панелі «Навчальний сервер» (src/app/ServerPanel.jsx). Сервер
// читає їх на кожному запиті. Вони зберігаються в localStorage, тож
// лишаються після перезавантаження сторінки, а тести, які очищають
// localStorage, працюють зі значеннями за замовчуванням.
const KEY = 'kino-server-controls'
const listeners = new Set()
let lastRaw
let lastControls

// delay: 'normal' (0,1–0,4 с) або 'uneven' (0,5–3 с, відповіді приходять
// в іншому порядку, ніж запити);
// requests: 'ok', 'error500' або 'offline' — для всіх запитів, крім
// POST /api/login;
// booking: 'ok' або 'conflict' — наступне бронювання отримує 409, після
// чого перемикач повертається на 'ok'.
export const defaultControls = {
  delay: 'normal',
  requests: 'ok',
  booking: 'ok',
}

export function getControls() {
  const raw = localStorage.getItem(KEY)
  if (raw !== lastRaw) {
    lastRaw = raw
    lastControls = { ...defaultControls, ...(raw ? JSON.parse(raw) : {}) }
  }
  return lastControls
}

export function setControl(name, value) {
  localStorage.setItem(KEY, JSON.stringify({ ...getControls(), [name]: value }))
  listeners.forEach((listener) => listener())
}

export function subscribeToControls(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
