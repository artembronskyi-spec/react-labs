import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { createQueryClient } from './queryClient.js'
import { routes } from './routes.js'
import ServerPanel from './ServerPanel.jsx'

// Роутер і клієнт TanStack Query створюються один раз, поза компонентом, щоб
// не створюватися заново на кожному рендері App: інакше кеш щоразу був би
// порожній.
const router = createBrowserRouter(routes)
const queryClient = createQueryClient()

// Під сайтом — панель навчального сервера, у куті — панель Devtools
// TanStack Query (у production-збірці її немає).
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ServerPanel />
      <ReactQueryDevtools />
    </QueryClientProvider>
  )
}
