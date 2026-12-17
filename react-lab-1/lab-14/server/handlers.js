import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { getControls, setControl } from './controls.js'
import { accounts } from './data/accounts.js'
import { movies } from './data/movies.js'
import { halls, sessions } from './data/sessions.js'
import {
  addTickets,
  findSession,
  freeSeats,
  readTickets,
  takeSeatsAsAnotherViewer,
  takenSeats,
} from './db.js'

// Навчальний сервер: обробники запитів до /api, написані на Mock Service
// Worker. Ті самі обробники відповідають сайту в браузері (browser.js) і
// тестам у Node.js (tests/server.js). Що відповідає кожен запит, описано в
// README.md. Файли в server/ не змінюйте.

// Токен входу: «demo.» і пошта в base64. Справжній сервер підписує токен
// секретним ключем, щоб ніхто не міг його підробити; цей токен може
// написати кожен, хто знає пошту.
export function tokenFor(email) {
  return `demo.${btoa(email)}`
}

// Користувач, чий токен прийшов у заголовку Authorization, або null.
function userOf(request) {
  const header = request.headers.get('Authorization') ?? ''
  if (!header.startsWith('Bearer demo.')) return null
  try {
    const email = atob(header.slice('Bearer demo.'.length))
    return accounts.find((account) => account.email === email) ?? null
  } catch {
    return null
  }
}

function fail(status, message, extra = {}) {
  return HttpResponse.json({ message, ...extra }, { status })
}

// Кожен обробник спершу чекає, як справжній сервер, а потім зважає на
// перемикач «Наступні запити» панелі. POST /api/login перемикач не чіпає.
function handle(method, path, resolver, { followsPanel = true } = {}) {
  return http[method](path, async (info) => {
    const controls = getControls()
    await (controls.delay === 'uneven'
      ? delay(500 + Math.random() * 2500)
      : delay())
    if (followsPanel && controls.requests === 'error500')
      return fail(500, 'Внутрішня помилка сервера')
    if (followsPanel && controls.requests === 'offline')
      return HttpResponse.error()
    return resolver(info)
  })
}

function movieTitle(movieId) {
  return movies.find((movie) => movie.id === movieId).title
}

// Сеанс у списку: з назвою фільму й кількістю вільних місць.
function sessionInList(session) {
  return {
    id: session.id,
    movieId: session.movieId,
    movieTitle: movieTitle(session.movieId),
    startsAt: session.startsAt,
    hall: session.hall,
    price: session.price,
    free: freeSeats(session),
  }
}

// Сеанс для бронювання: ще й розмір зали та зайняті місця.
function sessionWithSeats(session) {
  const { rows, seats } = halls[session.hall]
  return {
    ...sessionInList(session),
    rows,
    seats,
    taken: takenSeats(session.id),
  }
}

// Квиток: з назвою фільму, часом і залою сеансу.
function ticketWithSession(ticket) {
  const session = findSession(ticket.sessionId)
  return {
    id: ticket.id,
    sessionId: ticket.sessionId,
    row: ticket.row,
    seat: ticket.seat,
    movieTitle: movieTitle(session.movieId),
    startsAt: session.startsAt,
    hall: session.hall,
  }
}

export const handlers = [
  handle('get', '/api/movies', () => HttpResponse.json(movies)),

  handle('get', '/api/movies/:movieId', ({ params }) => {
    const movie = movies.find((item) => item.id === params.movieId)
    return movie ? HttpResponse.json(movie) : fail(404, 'Фільм не знайдено')
  }),

  // ?movieId=… — сеанси фільму, ?day=2026-12-08 — сеанси дня.
  handle('get', '/api/sessions', ({ request }) => {
    const query = new URL(request.url).searchParams
    const movieId = query.get('movieId')
    const day = query.get('day')
    const list = sessions
      .filter((session) => !movieId || session.movieId === movieId)
      .filter((session) => !day || session.startsAt.startsWith(day))
      .toSorted((a, b) => a.startsAt.localeCompare(b.startsAt))
    return HttpResponse.json(list.map(sessionInList))
  }),

  handle('get', '/api/sessions/:sessionId', ({ params }) => {
    const session = findSession(params.sessionId)
    return session
      ? HttpResponse.json(sessionWithSeats(session))
      : fail(404, 'Сеанс не знайдено')
  }),

  handle('get', '/api/tickets', ({ request }) => {
    const user = userOf(request)
    if (!user) return fail(401, 'Потрібно увійти')
    const mine = readTickets().filter((ticket) => ticket.email === user.email)
    return HttpResponse.json(mine.map(ticketWithSession))
  }),

  // Тіло: { sessionId, seats: [{ row, seat }, …] }.
  handle('post', '/api/bookings', async ({ request }) => {
    const user = userOf(request)
    if (!user) return fail(401, 'Потрібно увійти')
    const body = await request.json().catch(() => null)
    const seats = body?.seats
    if (!Array.isArray(seats) || seats.length === 0)
      return fail(400, 'Оберіть хоча б одне місце')
    const session = findSession(body.sessionId)
    if (!session) return fail(404, 'Сеанс не знайдено')
    const hall = halls[session.hall]
    const outside = seats.some(
      ({ row, seat }) =>
        !(row >= 1 && row <= hall.rows && seat >= 1 && seat <= hall.seats),
    )
    if (outside) return fail(400, 'Такого місця в залі немає')

    if (getControls().booking === 'conflict') {
      setControl('booking', 'ok')
      takeSeatsAsAnotherViewer(session.id, seats)
    }
    const taken = new Set(takenSeats(session.id))
    const busy = seats.filter(({ row, seat }) => taken.has(`${row}-${seat}`))
    if (busy.length > 0) return fail(409, 'Місце вже зайняте', { seats: busy })

    const added = addTickets(user.email, session.id, seats)
    return HttpResponse.json(added.map(ticketWithSession), { status: 201 })
  }),

  // Тіло: { email, password }. Відповідь: { user, token }.
  handle(
    'post',
    '/api/login',
    async ({ request }) => {
      const body = await request.json().catch(() => null)
      const account = accounts.find(
        (item) =>
          item.email === body?.email && item.password === body?.password,
      )
      if (!account) return fail(401, 'Невірна пошта або пароль')
      const { email, name, role } = account
      return HttpResponse.json({
        user: { email, name, role },
        token: tokenFor(email),
      })
    },
    { followsPanel: false },
  ),
]
