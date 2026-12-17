import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { expect, test } from 'vitest'
import { renderApp, signInAs, siteNav } from './app.jsx'
import { countRequests, server, takeSeats } from './server.js'

// Тести бронювання у вкладці TanStack Query (§4.7).

// Текст «Вільних місць: …» у рядку сеансу, чиє посилання «Обрати місця»
// називається label.
function freeSeats(label) {
  const row = screen.getByRole('link', { name: label }).closest('li')
  return within(row).getByText(/^Вільних місць:/).textContent
}

test('поки бронювання триває, кнопка вимкнена й показує «Бронюємо…», а сервер отримує один запит на бронювання', async () => {
  signInAs()
  const user = userEvent.setup()
  // Сервер відповідає на бронювання на 0,2 с пізніше, ніж зазвичай у
  // тестах, щоб тест побачив кнопку, поки запит триває. Обробник нічого не
  // повертає, тож відповідь дає звичайний обробник сервера.
  server.use(
    http.post('/api/bookings', async () => {
      await delay(200)
    }),
  )
  renderApp('/booking/s2', { tab: 'query' })
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 1, місце 1' }),
  )
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))

  const pending = await screen.findByRole('button', { name: 'Бронюємо…' })
  expect(pending).toBeDisabled()
  await user.click(pending)
  await waitFor(
    () =>
      expect(
        screen.queryByRole('button', { name: 'Бронюємо…' }),
      ).not.toBeInTheDocument(),
    { timeout: 2000 },
  )
  expect(
    countRequests('POST', '/api/bookings'),
    'запитів POST /api/bookings',
  ).toBe(1)
})

test('після бронювання «Мої квитки» показують нові квитки', async () => {
  signInAs()
  const user = userEvent.setup()
  const { router } = renderApp('/account/tickets', { tab: 'query' })
  await screen.findByText(/Квитків поки немає/)

  await act(() => router.navigate('/booking/s2'))
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 3, місце 4' }),
  )
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))

  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })
  expect(await screen.findByText('Ряд 3, місце 4')).toBeInTheDocument()
})

test('після бронювання «Розклад» показує менше вільних місць', async () => {
  signInAs()
  const user = userEvent.setup()
  renderApp('/schedule', { tab: 'query' })
  const label = 'Обрати місця: Земля, 8 грудня, 19:30'
  await screen.findByRole('link', { name: label })
  expect(freeSeats(label)).toBe('Вільних місць: 38')

  await user.click(screen.getByRole('link', { name: label }))
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 1, місце 1' }),
  )
  await user.click(screen.getByRole('button', { name: 'Ряд 1, місце 2' }))
  await user.click(screen.getByRole('button', { name: 'Забронювати' }))
  await screen.findByRole('heading', { level: 2, name: 'Мої квитки' })

  await user.click(within(siteNav()).getByRole('link', { name: 'Розклад' }))
  await screen.findByRole('link', { name: label })
  await waitFor(() => expect(freeSeats(label)).toBe('Вільних місць: 36'))
})

test('якщо обране місце вже зайняте, сторінка показує «Місце вже зайняте» й оновлену карту залу', async () => {
  signInAs()
  const user = userEvent.setup()
  renderApp('/booking/s2', { tab: 'query' })
  await user.click(
    await screen.findByRole('button', { name: 'Ряд 1, місце 1' }),
  )
  await user.click(screen.getByRole('button', { name: 'Ряд 1, місце 2' }))
  // Інший глядач бронює місце 1 у ряду 1, поки сторінка відкрита.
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
