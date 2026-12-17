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
export const fetchClient = {
  async get() {
    throw new Error('Not implemented: fetchClient.get')
  },
  async post() {
    throw new Error('Not implemented: fetchClient.post')
  },
}
