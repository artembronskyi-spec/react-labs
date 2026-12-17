import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { describe, expect, test } from 'vitest'
import { renderApp, settle, signInAs } from './app.jsx'
import {
  countAbortedRequests,
  countRequests,
  server,
  takeSeats,
} from './server.js'

function serverError() {
  return HttpResponse.json(
    { message: 'Внутрішня помилка сервера' },
    { status: 500 },
  )
}

// Сервер відповідає на запит сеансів 8 грудня на 0,3 с пізніше, ніж
// зазвичай у тестах, а на 10 грудня — одразу. lateDay завершується, коли
// сервер нарешті відповів на 8 грудня. Обробник нічого не повертає, тож
// відповідь дає звичайний обробник сервера.
function slowFirstDay() {
  let answered
  const lateDay = new Promise((resolve) => {
    answered = resolve
  })
  server.use(
    http.get('/api/sessions', async ({ request }) => {
      const day = new URL(request.url).searchParams.get('day')
      if (day === '2026-12-08') {
        await delay(300)
        answered()
      }
    }),
  )
  return lateDay
}

// Тести вкладок fetch (§4.4) і Axios (§4.5): обидві мають ті самі хуки на
// useEffect (src/shared/api/effectHooks.js), різниться лише клієнт.
describe.each([
  ['fetch', 'fetchClient'],
  ['axios', 'axiosClient'],
])('вкладка %s (%s)', (tab) => {
  test('«Афіша» показує фільми із сервера', async () => {
    renderApp('/', { tab })
    expect(
      await screen.findByRole('link', { name: 'Тіні забутих предків' }),
    ).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(6)
  })

  test('невідомий фільм показує «Фільм не знайдено»', async () => {
    renderApp('/movies/nope', { tab })
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Фільм не знайдено',
      }),
    ).toBeInTheDocument()
  })

  test('поки відповіді немає, сторінка показує «Завантаження…», а не помилку скасованого запиту', async () => {
    // У StrictMode React на мить демонтує щойно змонтовану сторінку, тож
    // перший запит скасовано. Сервер відповідає на 0,2 с пізніше, ніж
    // зазвичай у тестах, щоб тест побачив сторінку до відповіді.
    server.use(
      http.get('/api/movies/zemlia', async () => {
        await delay(200)
      }),
    )
    renderApp('/movies/zemlia', { tab })
    await settle()
    expect(screen.getByText('Завантаження…')).toBeInTheDocument()
    expect(screen.queryByRole('alert'), 'повідомлення про помилку').toBeNull()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Земля' }),
    ).toBeInTheDocument()
  })

  test('помилка сервера показує повідомлення, а «Спробувати ще» завантажує дані знову', async () => {
    const user = userEvent.setup()
    server.use(http.get('/api/movies', serverError))
    renderApp('/', { tab })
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
    renderApp('/', { tab })
    expect(await screen.findByText('Сервер недоступний')).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Спробувати ще' }),
    ).toBeInTheDocument()
  })

  test('після швидкого перемикання днів «Розклад» показує сеанси останнього обраного дня', async () => {
    const user = userEvent.setup()
    const lateDay = slowFirstDay()
    renderApp('/schedule?day=2026-12-09', { tab })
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
    slowFirstDay()
    renderApp('/schedule?day=2026-12-09', { tab })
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

  test('поки бронювання триває, кнопка вимкнена й показує «Бронюємо…», а сервер отримує один запит на бронювання', async () => {
    signInAs()
    const user = userEvent.setup()
    // Сервер відповідає на бронювання на 0,2 с пізніше, ніж зазвичай у
    // тестах, щоб тест побачив кнопку, поки запит триває.
    server.use(
      http.post('/api/bookings', async () => {
        await delay(200)
      }),
    )
    renderApp('/booking/s2', { tab })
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

  test('якщо обране місце вже зайняте, сторінка показує «Місце вже зайняте» й оновлену карту залу', async () => {
    signInAs()
    const user = userEvent.setup()
    renderApp('/booking/s2', { tab })
    await user.click(
      await screen.findByRole('button', { name: 'Ряд 1, місце 1' }),
    )
    await user.click(screen.getByRole('button', { name: 'Ряд 1, місце 2' }))
    // Інший глядач бронює місце 1 у ряду 1, поки сторінка відкрита.
    takeSeats('s2', [{ row: 1, seat: 1 }])
    await user.click(screen.getByRole('button', { name: 'Забронювати' }))

    expect(await screen.findByText('Місце вже зайняте')).toBeInTheDocument()
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Ряд 1, місце 1 (зайняте)' }),
      ).toBeDisabled(),
    )
    expect(
      screen.getByRole('button', { name: 'Ряд 1, місце 2' }),
      'місце, обране до бронювання',
    ).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByText('Оберіть місця на схемі зали.')).toBeInTheDocument()
  })
})
