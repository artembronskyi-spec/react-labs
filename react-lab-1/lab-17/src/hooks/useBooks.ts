import { useEffect, useState } from 'react'
import { fetchBooks } from '../api/books'
import type { Book } from '../types'

type CatalogState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; books: Book[] }

type UseBooksResult = CatalogState & { reload: () => void }

// Каталог з сервера. Повертає стан запиту:
//   { status: 'loading' }
//   { status: 'error', message }
//   { status: 'success', books }
// і функцію reload(), яка надсилає запит ще раз.
export function useBooks(): UseBooksResult {
  const [state, setState] = useState<CatalogState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchBooks(controller.signal).then(
      (books) => setState({ status: 'success', books }),
      (error: unknown) => {
        if (!controller.signal.aborted) {
          setState({
            status: 'error',
            message:
              error instanceof Error ? error.message : 'Невідома помилка',
          })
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
