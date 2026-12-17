import * as effectHooks from './effectHooks.js'
import * as loaderHooks from './loaderHooks.js'
import * as queryHooks from './queryHooks.js'
import { useTab } from './tabs.js'

// Хуки даних обраної вкладки (tabs.js). Сторінки викликають їх так:
//
//   const { useMovie } = useApi()
//   const movie = useMovie(movieId)
//
// Вкладки fetch і Axios мають спільні хуки на useEffect (effectHooks.js),
// які надсилають запити через клієнт вкладки (client.js). Вкладка TanStack
// Query має хуки на useQuery і useMutation (queryHooks.js). Вкладка React
// Router має хуки, які читають дані, завантажені loader-ами маршрутів
// (loaderHooks.js, §4.9). Хуки всіх вкладок мають ті самі назви й
// повертають те саме:
//
// - useMovies(), useMovie(movieId), useMovieSessions(movieId),
//   useDaySessions(day), useTickets() повертають
//   { data, isPending, isError, error, refetch }: data — дані з сервера;
//   isPending — true, поки даних ще немає; isError — true, якщо запит не
//   вдався, а error — його помилка; refetch() запитує дані знову;
// - useBooking(sessionId) повертає { session, book }: session — сеанс із
//   картою залу в тому самому вигляді, book — бронювання:
//   book.mutate(seats, { onSuccess, onError }) надсилає обрані місця,
//   book.isPending — true, поки запит триває, book.isError і book.error —
//   як вище.
//
// Компонент не може змінити хук, поки змонтований, тож RootLayout монтує
// сторінку заново, коли змінюють вкладку.
const hooksByTab = {
  fetch: effectHooks,
  axios: effectHooks,
  query: queryHooks,
  loader: loaderHooks,
}

export function useApi() {
  return hooksByTab[useTab()]
}
