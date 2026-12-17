import { http, HttpResponse } from 'msw/http'
import { describe, expect, test } from 'vitest'
import { tokenFor } from '../server/handlers.js'
import { axiosClient } from '../src/shared/api/axiosClient.js'
import { fetchClient } from '../src/shared/api/fetchClient.js'
import { HttpError } from '../src/shared/api/HttpError.js'
import { signInAs, viewer } from './app.jsx'
import { lastRequest, server } from './server.js'

// Помилка, якою відхилено проміс, або null, якщо проміс завершився успішно.
async function rejection(promise) {
  try {
    await promise
    return null
  } catch (error) {
    return error
  }
}

// Контракт обох клієнтів описано в src/shared/api/fetchClient.js. Кожен тест
// виконується двічі: для fetchClient (§4.4) і для axiosClient (§4.5).
describe.each([
  ['fetchClient', fetchClient],
  ['axiosClient', axiosClient],
])('%s', (name, client) => {
  test('повертає тіло відповіді як дані', async () => {
    const movies = await client.get('/movies')
    expect(movies).toHaveLength(6)
    expect(movies[1]).toMatchObject({ id: 'zemlia', title: 'Земля' })
  })

  test('надсилає дані POST у тілі запиту як JSON', async () => {
    signInAs()
    const tickets = await client.post('/bookings', {
      sessionId: 's2',
      seats: [{ row: 1, seat: 1 }],
    })
    expect(tickets, 'квитки з відповіді сервера').toMatchObject([
      { sessionId: 's2', row: 1, seat: 1, movieTitle: 'Земля' },
    ])
    expect(
      lastRequest().headers.get('Content-Type'),
      'заголовок Content-Type запиту',
    ).toMatch(/^application\/json/)
  })

  test('додає заголовок Authorization лише тоді, коли користувач увійшов', async () => {
    signInAs()
    await client.get('/tickets')
    expect(
      lastRequest().headers.get('Authorization'),
      'Authorization у запиті користувача, який увійшов',
    ).toBe(`Bearer ${tokenFor(viewer.email)}`)

    sessionStorage.clear()
    const error = await rejection(client.get('/tickets'))
    expect(
      lastRequest().headers.get('Authorization'),
      'Authorization у запиті гостя',
    ).toBeNull()
    expect(error?.status, 'статус відповіді гостю').toBe(401)
  })

  test('відповідь 404 стає помилкою HttpError зі статусом і повідомленням сервера', async () => {
    const error = await rejection(client.get('/movies/nope'))
    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({
      status: 404,
      message: 'Фільм не знайдено',
      body: { message: 'Фільм не знайдено' },
    })
  })

  test('відповідь 500 без JSON стає помилкою HttpError зі статусом 500', async () => {
    server.use(
      http.get(
        '/api/movies',
        () =>
          new HttpResponse('Internal Server Error', {
            status: 500,
            headers: { 'Content-Type': 'text/plain' },
          }),
      ),
    )
    const error = await rejection(client.get('/movies'))
    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({ status: 500, message: 'Помилка 500' })
  })

  test('недоступний сервер стає помилкою HttpError зі статусом 0', async () => {
    server.use(http.get('/api/movies', () => HttpResponse.error()))
    const error = await rejection(client.get('/movies'))
    expect(error).toBeInstanceOf(HttpError)
    expect(error).toMatchObject({ status: 0, message: 'Сервер недоступний' })
  })

  test('скасований запит відхиляється помилкою скасування, а не HttpError', async () => {
    const controller = new AbortController()
    const promise = client.get('/movies', { signal: controller.signal })
    controller.abort()
    const error = await rejection(promise)
    expect(error, 'помилка скасованого запиту').not.toBeNull()
    expect(error).not.toBeInstanceOf(HttpError)
    // fetch кидає AbortError, Axios — CanceledError.
    expect(['AbortError', 'CanceledError']).toContain(error.name)
  })
})
