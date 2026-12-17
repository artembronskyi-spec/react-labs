// API-клієнт на fetch (§4.4). Обидва клієнти, цей і axiosClient.js (§4.5),
// виконують той самий контракт, і його перевіряють ті самі тести,
// tests/client.test.js:
//
// - get(path, { signal }) надсилає GET на адресу '/api' + path, а
//   post(path, body, { signal }) — POST з тілом body. Обидва повертають
//   проміс, який завершується тілом відповіді, прочитаним з JSON;
// - відповідь зі статусом поза 200–299 відхиляє проміс помилкою
//   HttpError(status, message, body) з ./HttpError.js. message — поле
//   message тіла відповіді або «Помилка <status>», якщо такого поля немає
//   чи тіло не в JSON;
// - запит, який не дійшов до сервера, відхиляє проміс помилкою
//   HttpError(0, 'Сервер недоступний');
// - запит, скасований через signal, відхиляє проміс тією помилкою
//   скасування, яку кинув fetch (чи Axios), а не HttpError;
// - якщо користувач увійшов, тобто getToken() з ../auth/session.js
//   повертає токен, запит має заголовок Authorization: Bearer <токен>.
//   Запит гостя такого заголовка не має;
// - post надсилає body як JSON із заголовком
//   Content-Type: application/json.
import { getToken } from '../auth/session.js'
import { HttpError } from './HttpError.js'

// Тіло відповіді з помилкою: JSON, якщо сервер прислав JSON, інакше null.
function errorBody(response) {
  const type = response.headers.get('Content-Type')
  return type?.includes('application/json') ? response.json() : null
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const token = getToken()
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
    })
  } catch (error) {
    // Скасування — не помилка запиту: його кидає сам застосунок, і сайт
    // його не показує.
    if (signal?.aborted) throw error
    throw new HttpError(0, 'Сервер недоступний')
  }

  if (!response.ok) {
    const data = await errorBody(response)
    throw new HttpError(
      response.status,
      data?.message ?? `Помилка ${response.status}`,
      data,
    )
  }

  return response.json()
}

export const fetchClient = {
  get(path, { signal } = {}) {
    return request(path, { method: 'GET', signal })
  },
  post(path, body, { signal } = {}) {
    return request(path, { method: 'POST', body, signal })
  },
}
