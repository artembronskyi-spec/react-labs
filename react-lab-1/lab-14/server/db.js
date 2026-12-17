import { halls, sessions } from './data/sessions.js'

// Сховище навчального сервера: квитки, заброньовані на сайті, у
// localStorage браузера під ключем kino-server-bookings. Тож
// перезавантаження сторінки їх не стирає, а тести, які очищають
// localStorage, починають без квитків. Квиток: { id, email, sessionId, row,
// seat }.
//
// Справжній сервер зберігає дані в базі даних на своєму комп'ютері, і їх
// бачать усі відвідувачі сайту. Тут «сервер» працює в браузері відвідувача
// (browser.js), тож кожен браузер має власні квитки.
const KEY = 'kino-server-bookings'

export function readTickets() {
  return JSON.parse(localStorage.getItem(KEY) ?? '[]')
}

export function findSession(id) {
  return sessions.find((session) => session.id === id)
}

// Зайняті місця сеансу у форматі «ряд-місце»: зайняті заздалегідь і з
// квитків.
export function takenSeats(sessionId) {
  const taken = new Set(findSession(sessionId)?.taken)
  for (const ticket of readTickets()) {
    if (ticket.sessionId === sessionId)
      taken.add(`${ticket.row}-${ticket.seat}`)
  }
  return [...taken]
}

export function freeSeats(session) {
  const { rows, seats } = halls[session.hall]
  return rows * seats - takenSeats(session.id).length
}

// Створює по квитку на кожне місце: seats — масив { row, seat }.
export function addTickets(email, sessionId, seats) {
  const added = seats.map(({ row, seat }) => ({
    id: `${sessionId}-${row}-${seat}`,
    email,
    sessionId,
    row,
    seat,
  }))
  localStorage.setItem(KEY, JSON.stringify([...readTickets(), ...added]))
  return added
}

// Місця, які забронював інший глядач. Так працює перемикач «Наступне
// бронювання: помилка 409» на панелі, і так тести показують, що місце
// зайняли між відкриттям сторінки й кліком на «Забронювати».
export function takeSeatsAsAnotherViewer(sessionId, seats) {
  return addTickets('inshyi@kino.test', sessionId, seats)
}
