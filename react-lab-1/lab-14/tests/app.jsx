import { QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import { afterEach } from 'vitest'
import { tokenFor } from '../server/handlers.js'
import { createQueryClient } from '../src/app/queryClient.js'
import { routes } from '../src/app/routes.js'

export const viewer = {
  email: 'glyadach@kino.test',
  name: 'Глядач',
  role: 'viewer',
}

export const kinoman = {
  email: 'kinoman@kino.test',
  name: 'Кіноман',
  role: 'viewer',
}

// React Router записує в об'єкт `lazy` маршруту те, що вже завантажив, а
// цей об'єкт спільний для всіх роутерів, створених з того самого масиву
// маршрутів. Другий роутер з тих самих об'єктів тоді не знаходить лінивого
// маршруту: «No route matches URL». У браузері роутер один, а тести
// створюють новий роутер на кожен тест, тому кожен отримує копію маршрутів.
function copyRoutes(list) {
  return list.map((route) => ({
    ...route,
    lazy:
      route.lazy && typeof route.lazy === 'object'
        ? { ...route.lazy }
        : route.lazy,
    children: route.children && copyRoutes(route.children),
  }))
}

// Кожен тест отримує новий клієнт TanStack Query з createQueryClient()
// (src/app/queryClient.js), тож працює з вашими налаштуваннями й не бачить
// кешу інших тестів. Тест змінює лише retryDelay: повторні спроби
// починаються одразу. Із затримкою за замовчуванням (1 с перед першою
// повторною спробою, 2 с перед другою) сторінка показала б помилку 500 лише
// через 3 с, а findBy… у тестах чекає на елемент 1 с.
const clients = []

function createTestQueryClient() {
  const client = createQueryClient()
  const defaults = client.getDefaultOptions()
  client.setDefaultOptions({
    ...defaults,
    queries: { ...defaults.queries, retryDelay: 0 },
  })
  clients.push(client)
  return client
}

afterEach(() => {
  cleanup()
  clients.splice(0).forEach((client) => client.clear())
})

// Відкриває сайт за адресою url, як src/app/App.jsx, але з роутером у
// пам'яті замість адресного рядка браузера й без панелі навчального
// сервера. tab — вкладка панелі над сторінкою: 'fetch' (за замовчуванням),
// 'axios', 'query' чи 'loader'. Повертає й роутер: у router.state.location тест
// читає шлях і query, а router.navigate(-1) — кнопка «Назад».
export function renderApp(url = '/', { tab = 'fetch' } = {}) {
  localStorage.setItem('api-tab', tab)
  const router = createMemoryRouter(copyRoutes(routes), {
    initialEntries: [url],
  })
  const queryClient = createTestQueryClient()
  const view = render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </StrictMode>,
  )
  return { router, ...view }
}

// Користувач, який уже ввійшов: записує його й токен у sessionStorage, як
// signIn().
export function signInAs(account = viewer) {
  sessionStorage.setItem(
    'kino-session',
    JSON.stringify({ user: account, token: tokenFor(account.email) }),
  )
}

// Вхід через форму на сторінці «Вхід»: запит POST /api/login.
export async function signInWithForm(user, account = viewer) {
  await user.type(screen.getByLabelText('Пошта'), account.email)
  await user.type(screen.getByLabelText('Пароль'), 'kino2026')
  await user.click(screen.getByRole('button', { name: 'Увійти' }))
}

export function siteNav() {
  return screen.getByRole('navigation', { name: 'Основна навігація' })
}

// Чекає 50 мс: за цей час запити, які сторінка мала б надіслати, доходять
// до сервера, тож тест може їх порахувати.
export function settle() {
  return new Promise((resolve) => setTimeout(resolve, 50))
}
