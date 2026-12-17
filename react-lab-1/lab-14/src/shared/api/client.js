import { axiosClient } from './axiosClient.js'
import { fetchClient } from './fetchClient.js'
import { useTab } from './tabs.js'

// Клієнт, через який хуки вкладок fetch і Axios (effectHooks.js) надсилають
// запити: fetchClient у вкладці fetch, axiosClient у вкладці Axios.
export function useClient() {
  return useTab() === 'axios' ? axiosClient : fetchClient
}
