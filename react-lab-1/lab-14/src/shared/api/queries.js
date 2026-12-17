import { queryOptions } from '@tanstack/react-query'
import { fetchClient } from './fetchClient.js'

// Запити вкладки TanStack Query (§4.6): ключ і функція запиту описані разом
// в одному місці. Ключі йдуть від загального до конкретного, тож
// invalidateQueries({ queryKey: ['sessions'] }) позначить застарілими всі
// дані сеансів (§4.7).
export function moviesQuery() {
  return queryOptions({
    queryKey: ['movies'],
    queryFn: ({ signal }) => fetchClient.get('/movies', { signal }),
  })
}

export function movieQuery(movieId) {
  return queryOptions({
    queryKey: ['movies', movieId],
    queryFn: ({ signal }) => fetchClient.get(`/movies/${movieId}`, { signal }),
  })
}

export function movieSessionsQuery(movieId) {
  return queryOptions({
    queryKey: ['sessions', { movieId }],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions?movieId=${movieId}`, { signal }),
  })
}

export function daySessionsQuery(day) {
  return queryOptions({
    queryKey: ['sessions', { day }],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions?day=${day}`, { signal }),
  })
}

// Карта залу: місця займають інші глядачі, тож дані застарілі одразу.
export function sessionQuery(sessionId) {
  return queryOptions({
    queryKey: ['sessions', sessionId],
    queryFn: ({ signal }) =>
      fetchClient.get(`/sessions/${sessionId}`, { signal }),
    staleTime: 0,
  })
}

// Відповідь залежить від того, хто ввійшов, тож пошта користувача — частина
// ключа. Токен додає сам клієнт, тому функція запиту пошти не використовує.
export function ticketsQuery(email) {
  return queryOptions({
    queryKey: ['tickets', email],
    queryFn: ({ signal }) => fetchClient.get('/tickets', { signal }),
  })
}
