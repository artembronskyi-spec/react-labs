// Хуки даних вкладки TanStack Query: useQuery і useMutation (§4.6, §4.7).
// Що повертає кожен хук, описано в useApi.js.
//
// Стартовий проєкт: заготовки. Кожна повертає помилку, тож сторінки цієї
// вкладки показують «Не вдалося завантажити дані» з її повідомленням.

function notWritten(section) {
  return {
    data: undefined,
    isPending: false,
    isError: true,
    error: new Error(`Вкладку TanStack Query ще не написано (${section})`),
    refetch: () => {},
  }
}

export function useMovies() {
  return notWritten('§4.6')
}

export function useMovie() {
  return notWritten('§4.6')
}

export function useMovieSessions() {
  return notWritten('§4.6')
}

export function useDaySessions() {
  return notWritten('§4.6')
}

export function useTickets() {
  return notWritten('§4.6')
}

export function useBooking() {
  return {
    session: notWritten('§4.6'),
    book: { mutate: () => {}, isPending: false, isError: false, error: null },
  }
}
