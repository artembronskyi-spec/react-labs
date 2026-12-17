import { QueryClient } from '@tanstack/react-query'
import { HttpError } from '../shared/api/HttpError.js'

// Клієнт TanStack Query: у ньому зберігається кеш даних з сервера (§4.6).
// createQueryClient() викликають App.jsx і тести, тож кожен тест отримує
// новий клієнт із вашими налаштуваннями.
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Дані свіжі хвилину: сторінка, відкрита вдруге, показує їх без
        // нового запиту.
        staleTime: 60_000,
        // Повторювати лише помилки, після яких наступна спроба може
        // вдатися: 0 (сервер недоступний) і 5xx. Дві повторні спроби — три
        // запити разом.
        retry: (failureCount, error) =>
          failureCount < 2 &&
          error instanceof HttpError &&
          (error.status === 0 || error.status >= 500),
      },
    },
  })
}
