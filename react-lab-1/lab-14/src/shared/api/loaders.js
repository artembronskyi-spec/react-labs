import { chosenDay } from '../../routes/schedule/days.js'
import { fetchClient } from './fetchClient.js'
import { getTab } from './tabs.js'

// loader-и й action вкладки React Router (§4.9). loader маршруту роутер
// викликає перед тим, як показати сторінку, а action — коли сторінка
// надсилає дані (fetcher.submit). Обидва отримують { params, request }:
// params — параметри з адреси сторінки, request — запит роутера з адресою
// (request.url), сигналом скасування (request.signal) і, для action, тілом
// (request.json()).

// Обгортка loader-а для маршруту: loader працює лише у вкладці React
// Router. В інших вкладках сторінки завантажують дані самі, тож обгорнутий
// loader повертає null і запитів не надсилає. Коли обирають вкладку React
// Router, панель вкладок (ApiTabs.jsx) запускає loader-и відкритої сторінки
// знову. У routes.js маршрут отримує loader так:
//
//   { path: '…', loader: inLoaderTab(назваLoader), Component: … }
export function inLoaderTab(loader) {
  return (args) => (getTab() === 'loader' ? loader(args) : null)
}

// Результат одного запиту: { data } з даними сервера, якщо запит вдався,
// або { error } з його помилкою. Сторінки самі показують помилку кожних
// даних («Фільм не знайдено», «Спробувати ще»), тож loader не кидає помилки
// запиту, а повертає об'єкт, у якому кожні дані — результат settle(…) з
// промісом запиту.
export function settle(promise) {
  return promise.then(
    (data) => ({ data }),
    (error) => ({ error }),
  )
}

// «Афіша»: усі фільми.
export function moviesLoader({ request }) {
  return settle(fetchClient.get('/movies', { signal: request.signal })).then(
    (movies) => ({ movies }),
  )
}

// Сторінка фільму: фільм і його сеанси одночасно, а не один за одним.
export function movieLoader({ params, request }) {
  const { movieId } = params
  const signal = request.signal
  return Promise.all([
    settle(fetchClient.get(`/movies/${movieId}`, { signal })),
    settle(fetchClient.get(`/sessions?movieId=${movieId}`, { signal })),
  ]).then(([movie, sessions]) => ({ movie, sessions }))
}

// «Розклад»: сеанси того дня, який показує сторінка, — з ?day= адреси.
export function scheduleLoader({ request }) {
  const day = chosenDay(new URL(request.url).searchParams)
  return settle(
    fetchClient.get(`/sessions?day=${day}`, { signal: request.signal }),
  ).then((sessions) => ({ sessions }))
}

// «Мої квитки»: токен додає fetchClient, а гостя на сторінку не пускає
// middleware requireUser, який роутер виконує раніше за loader.
export function ticketsLoader({ request }) {
  return settle(fetchClient.get('/tickets', { signal: request.signal })).then(
    (tickets) => ({ tickets }),
  )
}

// Бронювання: сеанс із картою залу.
export function bookingLoader({ params, request }) {
  return settle(
    fetchClient.get(`/sessions/${params.sessionId}`, {
      signal: request.signal,
    }),
  ).then((session) => ({ session }))
}

// Бронювання через action маршруту: надсилає обрані місця й повертає
// результат settle(…), а не кидає помилку. Роутер після action знову
// запускає loader-и сторінки, тож після 409 карта залу оновлюється.
export async function bookingAction({ params, request }) {
  const { seats } = await request.json()
  return settle(
    fetchClient.post(
      '/bookings',
      { sessionId: params.sessionId, seats },
      { signal: request.signal },
    ),
  )
}
