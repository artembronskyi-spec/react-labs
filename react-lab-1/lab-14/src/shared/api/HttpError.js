// Помилка HTTP-запиту, яку кидають обидва API-клієнти (fetchClient.js,
// axiosClient.js):
// - status — статус відповіді (404, 500…) або 0, якщо запит не дійшов до
//   сервера;
// - message — повідомлення сервера з поля message тіла відповіді або
//   «Помилка <status>»;
// - body — тіло відповіді, яке прочитав клієнт (з JSON — об'єкт), або
//   null.
export class HttpError extends Error {
  constructor(status, message, body = null) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.body = body
  }
}
