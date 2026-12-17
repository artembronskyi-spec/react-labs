import { useEffect, useState } from 'react'
import { fetchBooks } from '../api/books'

// Каталог з сервера. Повертає стан запиту:
//   { status: 'loading' }
//   { status: 'error', message }
//   { status: 'success', books }
// і функцію reload(), яка надсилає запит ще раз.
export function useBooks() {
  const [state, setState] = useState({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchBooks(controller.signal).then(
      (books) => setState({ status: 'success', books }),
      (error) => {
        if (!controller.signal.aborted) {
          setState({ status: 'error', message: error.message })
        }
      },
    )
    return () => controller.abort()
  }, [attempt])

  function reload() {
    setState({ status: 'loading' })
    setAttempt((current) => current + 1)
  }

  return { ...state, reload }
}
