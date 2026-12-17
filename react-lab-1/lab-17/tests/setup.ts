import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { server } from './server'

// Навчальний сервер працює під час усіх тестів. Запит, на який у сервера
// немає обробника, — помилка тесту.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterAll(() => server.close())

// Після кожного тесту: прибрати відрендерене, скасувати заміни з
// server.use(…) і забути виклики функцій vi.fn().
afterEach(() => {
  cleanup()
  server.resetHandlers()
  vi.clearAllMocks()
})
