import { setupServer } from 'msw/node'
import { addTickets, takeSeatsAsAnotherViewer } from '../server/db.js'
import { handlers } from '../server/handlers.js'

// Навчальний сервер у тестах: ті самі обробники, що й у браузері
// (server/handlers.js), але через msw/node, який перехоплює запити fetch і
// Axios у Node.js. setup.js вмикає його перед тестами. Тест може замінити
// відповідь на якийсь запит через server.use(…); після тесту заміни
// скасовуються.
export const server = setupServer(...handlers)

// Запити, які отримав сервер від початку тесту. Їх записує подія
// request:start: вона спрацьовує на кожен запит, зокрема й на той, на який
// відповідає заміна з server.use(…).
const requests = []

server.events.on('request:start', ({ request }) => {
  requests.push({
    method: request.method,
    url: new URL(request.url),
    headers: request.headers,
    signal: request.signal,
  })
})

export function forgetRequests() {
  requests.length = 0
}

function sortedQuery(searchParams) {
  return [...searchParams].map(([name, value]) => `${name}=${value}`).sort()
}

// Скільки запитів method на адресу path отримав сервер у цьому тесті. path —
// шлях разом із query, наприклад '/api/sessions?day=2026-12-08'; порядок
// параметрів у query не важливий.
//
// Запитів, які сторінка сама скасувала, функція не рахує. У StrictMode React
// на мить демонтує щойно змонтований компонент; якщо функція запиту
// прочитала signal, TanStack Query тоді скасовує запит, якого вже ніхто не
// чекає, і надсилає новий, коли компонент монтується знову. Чи встигне
// скасований запит дійти до сервера, залежить від того, як швидко його
// скасовано, тож тест рахує лише ті, на чию відповідь сторінка чекала.
export function countRequests(method, path) {
  const expected = new URL(path, 'http://localhost')
  const query = sortedQuery(expected.searchParams).join('&')
  return requests.filter(
    (request) =>
      !request.signal.aborted &&
      request.method === method &&
      request.url.pathname === expected.pathname &&
      sortedQuery(request.url.searchParams).join('&') === query,
  ).length
}

// Скільки запитів method на адресу path сторінка скасувала через signal у
// цьому тесті, тобто перестала чекати на їхню відповідь.
export function countAbortedRequests(method, path) {
  const expected = new URL(path, 'http://localhost')
  const query = sortedQuery(expected.searchParams).join('&')
  return requests.filter(
    (request) =>
      request.signal.aborted &&
      request.method === method &&
      request.url.pathname === expected.pathname &&
      sortedQuery(request.url.searchParams).join('&') === query,
  ).length
}

// Останній запит, який отримав сервер: { method, url, headers, signal }.
export function lastRequest() {
  return requests.at(-1)
}

// Квитки, які глядач account уже має на сервері до початку тесту.
export function bookSeats(account, sessionId, seats) {
  addTickets(account.email, sessionId, seats)
}

// Інший глядач бронює місця seats, наприклад, поки сторінка бронювання
// відкрита.
export function takeSeats(sessionId, seats) {
  takeSeatsAsAnotherViewer(sessionId, seats)
}
