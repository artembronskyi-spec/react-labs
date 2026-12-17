import { useCallback, useEffect, useState } from 'react'
import { useClient } from './client.js'

// Хуки даних вкладок fetch і Axios: запит в ефекті, стан — у компоненті. Що
// повертає кожен хук, описано в useApi.js.
//
// Клієнт хук бере з useClient(): у вкладці fetch це fetchClient (§4.4), у
// вкладці Axios — axiosClient (§4.5). Ефект скасовує запит через
// AbortController, коли відповідь уже не потрібна, і записує результат разом
// з адресою, для якої його отримано: поки адреси різні, даних ще немає.
function useRequest(path) {
  const client = useClient()
  const [result, setResult] = useState(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    client.get(path, { signal }).then(
      (data) => {
        if (!signal.aborted) setResult({ path, data, error: null })
      },
      (error) => {
        if (!signal.aborted) setResult({ path, data: undefined, error })
      },
    )
    return () => controller.abort()
  }, [client, path, version])

  const current = result?.path === path ? result : null
  const refetch = useCallback(() => setVersion((count) => count + 1), [])

  return {
    data: current?.data,
    isPending: current === null,
    isError: Boolean(current?.error),
    error: current?.error ?? null,
    refetch,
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

// Бронювання надсилає обрані місця через client.post. Поки запит триває,
// book.isPending дорівнює true, тож сторінка вимикає кнопку й не надсилає
// другого бронювання. Після відповіді mutate викликає onSuccess чи onError;
// після 409 (місце зайняв інший глядач) ще й оновлює карту залу.
export function useBooking(sessionId) {
  const client = useClient()
  const session = useRequest(`/sessions/${sessionId}`)
  const [state, setState] = useState({ isPending: false, error: null })

  function mutate(seats, { onSuccess, onError } = {}) {
    if (state.isPending) return
    setState({ isPending: true, error: null })
    client.post('/bookings', { sessionId, seats }).then(
      () => {
        setState({ isPending: false, error: null })
        onSuccess?.()
      },
      (error) => {
        setState({ isPending: false, error })
        if (error.status === 409) session.refetch()
        onError?.(error)
      },
    )
  }

  return {
    session,
    book: {
      mutate,
      isPending: state.isPending,
      isError: state.error !== null,
      error: state.error,
    },
  }
}
