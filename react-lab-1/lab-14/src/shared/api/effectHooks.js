import { useEffect, useState } from 'react'
import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

// Хуки даних вкладок fetch і Axios: запит в ефекті, стан — у компоненті. Що
// повертає кожен хук, описано в useApi.js.
//
// Стартовий проєкт: обидві вкладки поки працюють через ці хуки з fetch
// просто в ефекті, без API-клієнта. Вони не скасовують запиту, не
// відкидають відповіді, яка прийшла запізно, не помічають, що сервер
// недоступний, а «Спробувати ще» нічого не робить. У §4.4 ви переписуєте
// useRequest і useBooking на клієнт вкладки (useClient() з client.js).
function useRequest(path) {
  const [response, setResponse] = useState(null)

  useEffect(() => {
    const token = getToken()
    fetch(`/api${path}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    }).then(async (answer) => {
      setResponse({ status: answer.status, body: await answer.json() })
    })
  }, [path])

  const failed = response !== null && response.status >= 400
  return {
    data: failed ? undefined : response?.body,
    isPending: response === null,
    isError: failed,
    error: failed
      ? new HttpError(response.status, response.body.message, response.body)
      : null,
    refetch: () => {},
  }
}

export function useMovies() {
  return useRequest('/movies')
}

export function useMovie(movieId) {
  return useRequest(`/movies/${movieId}`)
}

export function useMovieSessions(movieId) {
  return useRequest(`/sessions?movieId=${movieId}`)
}

export function useDaySessions(day) {
  return useRequest(`/sessions?day=${day}`)
}

export function useTickets() {
  return useRequest('/tickets')
}

// Бронювання стартового проєкту надсилає запит і викликає onSuccess, хоч би
// що відповів сервер.
export function useBooking(sessionId) {
  const session = useRequest(`/sessions/${sessionId}`)

  function mutate(seats, { onSuccess } = {}) {
    fetch('/api/bookings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getToken()}`,
      },
      body: JSON.stringify({ sessionId, seats }),
    }).then(() => onSuccess?.())
  }

  return {
    session,
    book: { mutate, isPending: false, isError: false, error: null },
  }
}
