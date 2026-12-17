// API-клієнт на Axios (§4.5): ті самі методи get і post і той самий
// контракт, що описаний у fetchClient.js, і ті самі тести,
// tests/client.test.js.
export const axiosClient = {
  async get() {
    throw new Error('Not implemented: axiosClient.get')
  },
  async post() {
    throw new Error('Not implemented: axiosClient.post')
  },
}
