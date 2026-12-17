// API-клієнт на Axios (§4.5): ті самі методи get і post і той самий
// контракт, що описаний у fetchClient.js, і ті самі тести,
// tests/client.test.js.
import axios from 'axios'
import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

// Екземпляр Axios зі спільною базовою адресою: шлях /movies він надсилає на
// /api/movies.
const instance = axios.create({ baseURL: '/api' })

// Перехоплювач запиту: додає Authorization, якщо getToken() повертає токен.
instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Перехоплювач відповіді: успішна відповідь віддає тіло, а помилку Axios
// перетворюють на HttpError. Скасування лишається помилкою скасування.
instance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (axios.isCancel(error)) throw error
    if (error.response) {
      const data = error.response.data
      throw new HttpError(
        error.response.status,
        data?.message ?? `Помилка ${error.response.status}`,
        data ?? null,
      )
    }
    throw new HttpError(0, 'Сервер недоступний')
  },
)

export const axiosClient = {
  get(path, { signal } = {}) {
    return instance.get(path, { signal })
  },
  post(path, body, { signal } = {}) {
    return instance.post(path, body, { signal })
  },
}
