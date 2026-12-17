import { delay, http, HttpResponse } from 'msw'
import { books } from './books'

function isFilledString(value: unknown): value is string {
  return typeof value === 'string' && value.trim() !== ''
}

// Обробники запитів навчального сервера. У браузері їх викликає
// server/browser.ts, у тестах — tests/server.ts.
export const handlers = [
  // Каталог: масив книжок { id, title, author, year, genre }.
  http.get('/api/books', async () => {
    await delay()
    return HttpResponse.json(books)
  }),

  // Пропозиція книжки: { title, author, email } → 201 { id }. Якщо якесь
  // поле порожнє — 400 { message }.
  http.post('/api/suggestions', async ({ request }) => {
    await delay()
    const body: unknown = await request.json()
    if (
      typeof body !== 'object' ||
      body === null ||
      !('title' in body && isFilledString(body.title)) ||
      !('author' in body && isFilledString(body.author)) ||
      !('email' in body && isFilledString(body.email))
    ) {
      return HttpResponse.json(
        { message: 'Потрібні назва, автор і email' },
        { status: 400 },
      )
    }
    return HttpResponse.json({ id: crypto.randomUUID() }, { status: 201 })
  }),
]
