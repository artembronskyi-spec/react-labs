import { useEffect, useState } from 'react'

// Вкладка fetch блогу: запит у useEffect через fetch, стан — у компоненті.
// Прапорець ignore — як на сторінці useEffect на react.dev: функція
// очищення ефекту ставить його в true, і відповідь на запит, який уже не
// потрібен, не потрапляє в стан. Що повертають хуки, описано в
// ../useApi.js.

// fetch відхиляє проміс, лише коли запит не дійшов до сервера; відповідь
// 404 чи 500 треба перевірити самому (поле ok).
async function fetchJson(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`Помилка ${response.status}`)
  return response.json()
}

// Дані з адреси url. Результат зберігається разом з адресою, для якої його
// отримано: поки адреса результату не збігається з url, даних для url ще
// немає (isPending). version — номер завантаження: якщо його збільшити,
// ефект запитує дані знову.
function useJson(url, version = 0) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    let ignore = false
    fetchJson(url).then(
      (data) => {
        if (!ignore) setResult({ url, data, error: null })
      },
      (error) => {
        if (!ignore) setResult({ url, data: undefined, error })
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
  return useJson('/api/posts')
}

export function usePost(postId) {
  return useJson(`/api/posts/${postId}`)
}

// Коментарі й форма нового коментаря. Кешу немає, тож після нового
// коментаря хук сам запитує список знову: збільшує version.
export function useComments(postId) {
  const [version, setVersion] = useState(0)
  const comments = useJson(`/api/posts/${postId}/comments`, version)
  const [sending, setSending] = useState({ isPending: false, error: null })

  function mutate(text, { onSuccess } = {}) {
    setSending({ isPending: true, error: null })
    fetchJson(`/api/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    }).then(
      () => {
        setSending({ isPending: false, error: null })
        setVersion((count) => count + 1)
        onSuccess?.()
      },
      (error) => setSending({ isPending: false, error }),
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
