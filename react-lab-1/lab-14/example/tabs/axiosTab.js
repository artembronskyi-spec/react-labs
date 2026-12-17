import axios from 'axios'
import { useEffect, useState } from 'react'

// Вкладка Axios блогу: те саме, що вкладка fetch (fetchTab.js), але запити
// надсилає Axios. Що повертають хуки, описано в ../useApi.js.
//
// Чим Axios відрізняється від fetch у цьому коді:
// - axios.get і axios.post повертають об'єкт відповіді, а дані, вже
//   прочитані з JSON, — у його полі data;
// - axios.post сам надсилає об'єкт як JSON із заголовком Content-Type;
// - Axios сам відхиляє проміс, коли статус відповіді поза 2xx; тоді
//   помилка має поле response зі статусом. Помилка без response — запит,
//   який не дійшов до сервера.
function toError(error) {
  return error.response
    ? new Error(`Помилка ${error.response.status}`)
    : new Error('Сервер недоступний')
}

// Дані з адреси url, як useJson у fetchTab.js.
function useData(url, version = 0) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    let ignore = false
    axios.get(url).then(
      (response) => {
        if (!ignore) setResult({ url, data: response.data, error: null })
      },
      (error) => {
        if (!ignore) setResult({ url, data: undefined, error: toError(error) })
      },
    )
    return () => {
      ignore = true
    }
  }, [url, version])

  const current = result?.url === url ? result : null
  return {
    data: current?.data,
    isPending: current === null,
    isError: Boolean(current?.error),
    error: current?.error ?? null,
  }
}

export function usePosts() {
  return useData('/api/posts')
}

export function usePost(postId) {
  return useData(`/api/posts/${postId}`)
}

export function useComments(postId) {
  const [version, setVersion] = useState(0)
  const comments = useData(`/api/posts/${postId}/comments`, version)
  const [sending, setSending] = useState({ isPending: false, error: null })

  function mutate(text, { onSuccess } = {}) {
    setSending({ isPending: true, error: null })
    axios.post(`/api/posts/${postId}/comments`, { text }).then(
      () => {
        setSending({ isPending: false, error: null })
        setVersion((count) => count + 1)
        onSuccess?.()
      },
      (error) => setSending({ isPending: false, error: toError(error) }),
    )
  }

  return {
    comments,
    addComment: {
      mutate,
      isPending: sending.isPending,
      isError: sending.error !== null,
      error: sending.error,
    },
  }
}
