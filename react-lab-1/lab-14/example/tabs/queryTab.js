import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// Вкладка TanStack Query блогу: дані зберігаються в кеші QueryClient
// (../App.jsx), а не в стані компонента. Запити надсилає fetch, як у
// вкладці fetch. Що повертають хуки, описано в ../useApi.js.

async function fetchJson(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`Помилка ${response.status}`)
  return response.json()
}

export function usePosts() {
  return useQuery({
    queryKey: ['posts'],
    queryFn: ({ signal }) => fetchJson('/api/posts', { signal }),
  })
}

export function usePost(postId) {
  return useQuery({
    queryKey: ['posts', postId],
    queryFn: ({ signal }) => fetchJson(`/api/posts/${postId}`, { signal }),
  })
}

// Коментарі й форма нового коментаря. Після нового коментаря мутація
// позначає список застарілим (invalidateQueries), і TanStack Query запитує
// його знову.
export function useComments(postId) {
  const queryClient = useQueryClient()
  const comments = useQuery({
    queryKey: ['posts', postId, 'comments'],
    queryFn: ({ signal }) =>
      fetchJson(`/api/posts/${postId}/comments`, { signal }),
  })
  const addComment = useMutation({
    mutationFn: (text) =>
      fetchJson(`/api/posts/${postId}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['posts', postId, 'comments'],
      })
    },
  })
  return { comments, addComment }
}
