import { useSyncExternalStore } from 'react'

// Вкладки панелі над сторінкою: якими засобами сайт надсилає запити до
// сервера. Сторінки у вкладках однакові, різняться лише хуки даних
// (useApi.js). Обрана вкладка зберігається в localStorage під ключем
// api-tab, тож лишається після перезавантаження сторінки, а тести, які
// очищають localStorage, починають з першої вкладки.
export const tabs = [
  { id: 'fetch', label: 'fetch' },
  { id: 'axios', label: 'Axios' },
  { id: 'query', label: 'TanStack Query' },
  { id: 'loader', label: 'React Router' },
]

const KEY = 'api-tab'
const listeners = new Set()

// list — вкладки, які показує панель: блог з §4.3 показує лише перші три.
// Збережена вкладка, якої в list немає, означає першу вкладку list.
export function getTab(list = tabs) {
  const saved = localStorage.getItem(KEY)
  return list.some((tab) => tab.id === saved) ? saved : list[0].id
}

export function setTab(id) {
  localStorage.setItem(KEY, id)
  listeners.forEach((listener) => listener())
}

function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// Хук для компонентів: id обраної вкладки; компонент рендериться знову,
// коли вкладку змінюють.
export function useTab(list = tabs) {
  return useSyncExternalStore(subscribe, () => getTab(list))
}
