import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { expect, test } from 'vitest'
import { renderApp, signInAs, siteNav, viewer } from './app.jsx'
import {
  bookSeats,
  countAbortedRequests,
  countRequests,
  server,
  takeSeats,
} from './server.js'

// Тести вкладки React Router (§4.9): дані завантажують loader-и маршрутів,
// бронює action маршруту. npm test їх не запускає, їхня команда —
// npm run test:loader.

function serverError() {
  return HttpResponse.json(
    { message: 'Внутрішня помилка сервера' },
    { status: 500 },
  )
}

// Текст «Вільних місць: …» у рядку сеансу, чиє посилання «Обрати місця»
// називається label.
function freeSeats(label) {
  const row = screen.getByRole('link', { name: label }).closest('li')
  return within(row).getByText(/^Вільних місць:/).textContent
}

test('«Афіша» показує фільми із сервера', async () => {
  renderApp('/', { tab: 'loader' })
  expect(
    await screen.findByRole('link', { name: 'Тіні забутих предків' }),
  ).toBeInTheDocument()
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(6)
})

test('в інших вкладках loader-и не надсилають запитів', async () => {
  renderApp('/movies/zemlia', { tab: 'query' })
  await screen.findByRole('heading', { level: 1, name: 'Земля' })
  await screen.findAllByRole('link', { name: /грудня/ })
  expect(countRequests('GET', '/api/movies/zemlia')).toBe(1)
  expect(countRequests('GET', '/api/sessions?movieId=zemlia')).toBe(1)
})

test('сторінка фільму запитує фільм і його сеанси одночасно, а не один за одним', async () => {
  // Сервер не відповідає на запит фільму, доки тест не дозволить.
  let answerMovie
  const movieAnswered = new Promise((resolve) => {
    answerMovie = resolve
  })
  server.use(
    http.get('/api/movies/:movieId', async () => {
      await movieAnswered
    }),
  )
  renderApp('/movies/zemlia', { tab: 'loader' })

  // Запит сеансів приходить, поки відповіді на запит фільму ще немає.
  await waitFor(() =>
    expect(
      countRequests('GET', '/api/sessions?movieId=zemlia'),
      'запитів GET /api/sessions?movieId=zemlia до відповіді на запит фільму',
    ).toBe(1),
  )
  answerMovie()
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Земля' }),
  ).toBeInTheDocument()
  expect(
    screen.getAllByRole('link', { name: /грудня/ }).length,
  ).toBeGreaterThan(0)
})

test('невідомий фільм показує «Фільм не знайдено»', async () => {
  renderApp('/movies/nemaye', { tab: 'loader' })
  expect(
    await screen.findByRole('heading', { level: 1, name: 'Фільм не знайдено' }),
  ).toBeInTheDocument()
})

test('помилка сервера показує повідомлення, а «Спробувати ще» завантажує дані знову', async () => {
  const user = userEvent.setup()
  server.use(http.get('/api/movies', serverError))
  renderApp('/', { tab: 'loader' })
  expect(
    await screen.findByText('Внутрішня помилка сервера'),
  ).toBeInTheDocument()

  server.resetHandlers()
  await user.click(screen.getByRole('button', { name: 'Спробувати ще' }))
  expect(
    await screen.findByRole('link', { name: 'Тіні забутих предків' }),
  ).toBeInTheDocument()
})

test('недоступний сервер показує «Сервер недоступний» і кнопку «Спробувати ще»', async () => {
  server.use(http.get('/api/movies', () => HttpResponse.error()))
  renderApp('/', { tab: 'loader' })
  expect(await screen.findByText('Сервер недоступний')).toBeInTheDocument()
  expect(
    screen.getByRole('button', { name: 'Спробувати ще' }),
  ).toBeInTheDocument()
})

test('«Розклад» показує сеанси дня з адреси сторінки', async () => {
  renderApp('/schedule?day=2026-12-10', { tab: 'loader' })
  const shown = await screen.findAllByRole('link', { name: /^Обрати місця:/ })
  for (const link of shown) {
    expect(link.getAttribute('aria-label'), 'сеанс на сторінці').toContain(
      '10 грудня',
    )
  }
  expect(countRequests('GET', '/api/sessions?day=2026-12-10')).toBe(1)
})

test('запит дня, відповідь на який уже не потрібна, скасовано через signal', async () => {
  const user = userEvent.setup()
  server.use(
    http.get('/api/sessions', async ({ request }) => {
      if (new URL(request.url).searchParams.get('day') === '2026-12-08')
        await delay(300)
    }),
  )
  renderApp('/schedule?day=2026-12-09', { tab: 'loader' })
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

test('«Мої квитки» показують квитки користувача, який увійшов', async () => {
  signInAs()
  bookSeats(viewer, 's2', [{ row: 5, seat: 6 }])
  renderApp('/account/tickets', { tab: 'loader' })
  expect(await screen.findByText('Ряд 5, місце 6')).toBeInTheDocument()
})

test('коли обирають вкладку React Router, сторінка показує дані з loader-а', async () => {
  const user = userEvent.setup()
  renderApp('/schedule?day=2026-12-09')
  await screen.findAllByRole('link', { name: /^Обрати місця: .*9 грудня/ })

  await user.click(screen.getByRole('tab', { name: 'React Router' }))
  expect(
    (await screen.findAllByRole('link', { name: /^Обрати місця: .*9 грудня/ }))
      .length,
  ).toBeGreaterThan(0)
  expect(
    countRequests('GET', '/api/sessions?day=2026-12-09'),
    'запитів GET /api/sessions?day=2026-12-09: вкладки fetch і React Router',
  ).toBe(2)
})

test('поки бронювання триває, кнопка вимкнена й показує «Бронюємо…», а сервер отримує один запит на бронювання', async () => {
  signInAs()
  const user = userEvent.setup()
  server.use(
    http.post('/api/bookings', async () => {
      await delay(200)
    }),
  )
  renderApp('/booking/s2', { tab: 'loader' })
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 1, місце 1' }),
  )
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))

  const pending = await screen.findByRole('button', { name: 'Бронюємо…' })
  expect(pending).toBeDisabled()
  await user.click(pending)
  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })
  expect(
    countRequests('POST', '/api/bookings'),
    'запитів POST /api/bookings',
  ).toBe(1)
})

test('після бронювання роутер сам перезапускає loader сторінки бронювання', async () => {
  signInAs()
  const user = userEvent.setup()
  renderApp('/booking/s2', { tab: 'loader' })
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 2, місце 2' }),
  )
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))
  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })

  expect(
    countRequests('GET', '/api/sessions/s2'),
    'запитів GET /api/sessions/s2: відкриття сторінки й перезапуск після action',
  ).toBe(2)
})

test('після бронювання «Мої квитки» й «Розклад» показують нові дані', async () => {
  signInAs()
  const user = userEvent.setup()
  const { router } = renderApp('/schedule', { tab: 'loader' })
  const label = 'Обрати місця: Земля, 8 грудня, 19:30'
  await screen.findByRole('link', { name: label })
  expect(freeSeats(label)).toBe('Вільних місць: 38')

  await act(() => router.navigate('/booking/s2'))
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 3, місце 4' }),
  )
  await user.click(screen.getByRole('button', { name: 'Ряд 3, місце 5' }))
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))
  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })
  expect(await screen.findByText('Ряд 3, місце 4')).toBeInTheDocument()

  await user.click(within(siteNav()).getByRole('link', { name: 'Розклад' }))
  await screen.findByRole('link', { name: label })
  expect(freeSeats(label)).toBe('Вільних місць: 36')
})

test('якщо обране місце вже зайняте, сторінка показує «Місце вже зайняте» й оновлену карту залу', async () => {
  signInAs()
  const user = userEvent.setup()
  renderApp('/booking/s2', { tab: 'loader' })
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 1, місце 1' }),
  )
  await user.click(screen.getByRole('button', { name: 'Ряд 1, місце 2' }))
  takeSeats('s2', [{ row: 1, seat: 1 }])
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))

  expect(await screen.findByText('Місце вже зайняте')).toBeInTheDocument()
  expect(
    await screen.findByRole('button', { name: 'Ряд 1, місце 1 (зайняте)' }),
  ).toBeDisabled()
  expect(
    screen.getByRole('button', { name: 'Ряд 1, місце 2' }),
    'місце, обране до бронювання',
  ).toHaveAttribute('aria-pressed', 'false')
  expect(screen.getByText('Оберіть місця на схемі зали.')).toBeInTheDocument()
})
