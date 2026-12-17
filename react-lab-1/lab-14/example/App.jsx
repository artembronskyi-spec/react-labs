import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { createBrowserRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import ServerPanel from '../src/app/ServerPanel.jsx'
import { routes } from './routes.js'

// Роутер і клієнт TanStack Query створюються один раз, поза компонентом.
const router = createBrowserRouter(routes)
const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ServerPanel bookings={false} />
      <ReactQueryDevtools />
    </QueryClientProvider>
  )
}
