import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach, vi } from 'vitest'
import { forgetRequests, server } from './server.js'

// Навчальний сервер працює під час усіх тестів. Запит, на який у сервера
// немає обробника, — помилка тесту.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

// Кожен тест починає як гість, без квитків на сервері й з перемикачами
// панелі «Навчальний сервер» у положенні за замовчуванням: усе це
// зберігається в sessionStorage і localStorage.
beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
  forgetRequests()
})

afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.clearAllMocks()
})
