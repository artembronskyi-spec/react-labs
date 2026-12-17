import { useSyncExternalStore } from 'react'

// Вхід через навчальний сервер: signIn() надсилає пошту й пароль на
// POST /api/login, а сервер відповідає користувачем і токеном. Обидва
// зберігаються в sessionStorage під ключем kino-session, тож сесія
// закінчується, коли закривають вкладку. Облікові записи — у README.md.
//
// Справжній сайт так не робить: сесію тримає сервер, а браузер отримує від
// нього cookie з атрибутом httpOnly, яку JavaScript не може прочитати.
// Цей модуль лише імітує сесію, щоб показати маршрути й запити з токеном.
const KEY = 'kino-session'
const listeners = new Set()
let lastRaw = null
let lastSession = null

function notify() {
  listeners.forEach((listener) => listener())
}

// Сесія { user, token } або null. Читає sessionStorage щоразу, тож тести
// можуть очистити його перед кожним тестом. Поки рядок у сховищі той самий,
// повертає той самий об'єкт: так хоче useSyncExternalStore.
function readSession() {
  const raw = sessionStorage.getItem(KEY)
  if (raw !== lastRaw) {
    lastRaw = raw
    lastSession = raw ? JSON.parse(raw) : null
  }
  return lastSession
}

// Користувач { email, name, role } або null, якщо ніхто не ввійшов. Можна
// викликати будь-де, зокрема в middleware.
export function getUser() {
  return readSession()?.user ?? null
}

// Токен користувача, який увійшов, або null. Сервер приймає його в
// заголовку Authorization: Bearer <токен>.
export function getToken() {
  return readSession()?.token ?? null
}

// Надсилає пошту й пароль на сервер. Повертає проміс, який завершується
// користувачем або помилкою з повідомленням сервера, наприклад «Невірна
// пошта або пароль».
export async function signIn(email, password) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  const body = await response.json()
  if (!response.ok) throw new Error(body.message)
  sessionStorage.setItem(KEY, JSON.stringify(body))
  notify()
  return body.user
}

export function signOut() {
  sessionStorage.removeItem(KEY)
  notify()
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Хук для компонентів: користувач або null; компонент рендериться знову,
// коли користувач входить чи виходить.
export function useUser() {
  return useSyncExternalStore(subscribe, getUser)
}
