import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { expect, test } from 'vitest'
import {
  kinoman,
  renderApp,
  settle,
  signInAs,
  signInWithForm,
  siteNav,
  viewer,
} from './app.jsx'
import {
  bookSeats,
  countAbortedRequests,
  countRequests,
  server,
} from './server.js'

// Тести вкладки TanStack Query (§4.6).

function serverError() {
  return HttpResponse.json(
    { message: 'Внутрішня помилка сервера' },
    { status: 500 },
  )
}

test('«Афіша» показує фільми із сервера', async () => {
  renderApp('/', { tab: 'query' })
  expect(
    await screen.findByRole('link', { name: 'Тіні забутих предків' }),
  ).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(6)
})

test('невідомий сеанс показує «Сеанс не знайдено»', async () => {
  signInAs()
  renderApp('/booking/s99', { tab: 'query' })
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Сеанс не знайдено' }),
  ).toBeInTheDocument()
})

test('помилка сервера показує повідомлення, а «Спробувати ще» завантажує дані знову', async () => {
  const user = userEvent.setup()
  server.use(http.get('/api/movies', serverError))
  renderApp('/', { tab: 'query' })
  expect(
    await screen.findByText('Внутрішня помилка сервера'),
  ).toBeInTheDocument()

  server.resetHandlers()
  await user.click(screen.getByRole('button', { name: 'Спробувати ще' }))
  expect(
    await screen.findByRole('link', { name: 'Тіні забутих предків' }),
  ).toBeInTheDocument()
})

test('помилку 404 сайт не повторює, а помилку 500 повторює двічі', async () => {
  const notFound = renderApp('/movies/nope', { tab: 'query' })
  await screen.findByRole('heading', { level: 1, name: 'Фільм не знайдено' })
  await settle()
  expect(
    countRequests('GET', '/api/movies/nope'),
    'запитів GET /api/movies/nope',
  ).toBe(1)
  notFound.unmount()

  server.use(http.get('/api/movies/zemlia', serverError))
  renderApp('/movies/zemlia', { tab: 'query' })
  await screen.findByText('Внутрішня помилка сервера')
  await settle()
  expect(
    countRequests('GET', '/api/movies/zemlia'),
    'запитів GET /api/movies/zemlia: перша спроба й дві повторні',
  ).toBe(3)
})

test('після швидкого перемикання днів «Розклад» показує сеанси останнього обраного дня', async () => {
  const user = userEvent.setup()
  // Сервер відповідає на 8 грудня пізно, а на 10 грудня рано, тож відповідь
  // на перший із двох запитів приходить останньою. Обробник нічого не
  // повертає, тож відповідь дає звичайний обробник сервера.
  let lateDayAnswered
  const lateDay = new Promise((resolve) => {
    lateDayAnswered = resolve
  })
  server.use(
    http.get('/api/sessions', async ({ request }) => {
      const day = new URL(request.url).searchParams.get('day')
      if (day === '2026-12-08') {
        await delay(300)
        lateDayAnswered()
      }
      if (day === '2026-12-10') await delay(20)
    }),
  )
  renderApp('/schedule?day=2026-12-09', { tab: 'query' })
  await screen.findAllByRole('link', { name: /^Обрати місця: .*9 грудня/ })

  const days = screen.getByRole('navigation', { name: 'Дні розкладу' })
  await user.click(within(days).getByRole('link', { name: /, 8 грудня/ }))
  await user.click(within(days).getByRole('link', { name: /, 10 грудня/ }))
  await lateDay
  await settle()

  const shown = screen
    .getAllByRole('link', { name: /^Обрати місця:/ })
    .map((link) => link.getAttribute('aria-label'))
  expect(shown.length, 'сеансів на сторінці').toBeGreaterThan(0)
  for (const label of shown) {
    expect(label, 'сеанс на сторінці').toContain('10 грудня')
  }
})

test('запит дня, відповідь на який уже не потрібна, скасовано через signal', async () => {
  const user = userEvent.setup()
  server.use(
    http.get('/api/sessions', async ({ request }) => {
      const day = new URL(request.url).searchParams.get('day')
      if (day === '2026-12-08') await delay(300)
    }),
  )
  renderApp('/schedule?day=2026-12-09', { tab: 'query' })
  await screen.findAllByRole('link', { name: /^Обрати місця: .*9 грудня/ })

  const days = screen.getByRole('navigation', { name: 'Дні розкладу' })
  await user.click(within(days).getByRole('link', { name: /, 8 грудня/ }))
  await user.click(within(days).getByRole('link', { name: /, 10 грудня/ }))
  await screen.findAllByRole('link', { name: /^Обрати місця: .*10 грудня/ })

  expect(
    countAbortedRequests('GET', '/api/sessions?day=2026-12-08'),
    'скасованих запитів GET /api/sessions?day=2026-12-08',
  ).toBe(1)
})

test('перше відкриття сторінки надсилає один запит на кожні дані, навіть у StrictMode', async () => {
  renderApp('/movies/zemlia', { tab: 'query' })
  await screen.findByRole('heading', { level: 1, name: 'Земля' })
  await screen.findByRole('link', { name: '8 грудня, 19:30' })
  await settle()

  expect(
    countRequests('GET', '/api/movies/zemlia'),
    'запитів GET /api/movies/zemlia',
  ).toBe(1)
  expect(
    countRequests('GET', '/api/sessions?movieId=zemlia'),
    'запитів GET /api/sessions?movieId=zemlia',
  ).toBe(1)
})

test('сторінки, відкриті вдруге протягом хвилини, показують дані без нового запиту', async () => {
  bookSeats(viewer, 's2', [{ row: 1, seat: 1 }])
  signInAs()
  const user = userEvent.setup()
  renderApp('/', { tab: 'query' })
  const nav = await screen.findByRole('navigation', {
    name: 'Основна навігація',
  })

  // Уперше: «Афіша», «Розклад», «Мої квитки».
  await screen.findByRole('link', { name: 'Земля' })
  await user.click(within(nav).getByRole('link', { name: 'Розклад' }))
  await screen.findByRole('link', { name: /^Обрати місця: Земля/ })
  await user.click(within(nav).getByRole('link', { name: 'Кабінет' }))
  await user.click(await screen.findByRole('link', { name: 'Мої квитки' }))
  await screen.findByRole('heading', { level: 3, name: 'Земля' })

  // Удруге: дані на сторінці одразу, разом із заголовком.
  await user.click(within(nav).getByRole('link', { name: 'Афіша' }))
  await screen.findByRole('heading', { level: 1, name: 'Афіша' })
  expect(screen.getByRole('link', { name: 'Земля' })).toBeInTheDocument()
  await user.click(within(nav).getByRole('link', { name: 'Розклад' }))
  await screen.findByRole('heading', { level: 1, name: 'Розклад' })
  expect(
    screen.getByRole('link', { name: /^Обрати місця: Земля/ }),
  ).toBeInTheDocument()
  await user.click(within(nav).getByRole('link', { name: 'Кабінет' }))
  await user.click(await screen.findByRole('link', { name: 'Мої квитки' }))
  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })
  expect(
    screen.getByRole('heading', { level: 3, name: 'Земля' }),
  ).toBeInTheDocument()
  await settle()

  expect(countRequests('GET', '/api/movies'), 'запитів GET /api/movies').toBe(1)
  expect(
    countRequests('GET', '/api/sessions?day=2026-12-08'),
    'запитів GET /api/sessions?day=2026-12-08',
  ).toBe(1)
  expect(countRequests('GET', '/api/tickets'), 'запитів GET /api/tickets').toBe(
    1,
  )
})

test('карту залу сайт запитує в сервера щоразу, коли відкривають бронювання', async () => {
  signInAs()
  const user = userEvent.setup()
  const { router } = renderApp('/booking/s2', { tab: 'query' })
  await screen.findByRole('button', { name: 'Ряд 1, місце 1' })
  await settle()
  const first = countRequests('GET', '/api/sessions/s2')

  await user.click(within(siteNav()).getByRole('link', { name: 'Афіша' }))
  await screen.findByRole('heading', { level: 1, name: 'Афіша' })
  await act(() => router.navigate(-1))
  await screen.findByRole('button', { name: 'Ряд 1, місце 1' })
  await settle()

  expect(
    countRequests('GET', '/api/sessions/s2'),
    'запитів GET /api/sessions/s2 після другого відкриття',
  ).toBeGreaterThan(first)
})

test('після виходу й входу іншого користувача «Мої квитки» показують лише його квитки', async () => {
  bookSeats(viewer, 's2', [{ row: 1, seat: 1 }])
  bookSeats(kinoman, 's4', [{ row: 2, seat: 3 }])
  signInAs(viewer)
  const user = userEvent.setup()
  renderApp('/account/tickets', { tab: 'query' })
  await screen.findByRole('heading', { level: 3, name: 'Земля' })

  await user.click(within(siteNav()).getByRole('button', { name: 'Вийти' }))
  await user.click(
    await within(siteNav()).findByRole('link', { name: 'Увійти' }),
  )
  await screen.findByRole('heading', { level: 1, name: 'Вхід' })
  await signInWithForm(user, kinoman)
  await user.click(await screen.findByRole('link', { name: 'Мої квитки' }))
  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })

  expect(
    screen.queryByRole('heading', { level: 3, name: 'Земля' }),
    'квиток першого користувача',
  ).not.toBeInTheDocument()
  expect(
    await screen.findByRole('heading', { level: 3, name: 'Пропала грамота' }),
  ).toBeInTheDocument()
  expect(
    screen.queryByRole('heading', { level: 3, name: 'Земля' }),
    'квиток першого користувача',
  ).not.toBeInTheDocument()
})
