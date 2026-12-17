import { tabs, useTab } from '../src/shared/api/tabs.js'
import * as axiosTab from './tabs/axiosTab.js'
import * as fetchTab from './tabs/fetchTab.js'
import * as queryTab from './tabs/queryTab.js'

// Хуки даних обраної вкладки блогу. Хуки кожної вкладки мають ті самі
// назви й повертають те саме:
//
// - usePosts(), usePost(postId) повертають { data, isPending, isError,
//   error }: data — дані з сервера; isPending — true, поки даних ще немає;
//   isError — true, якщо запит не вдався, а error — його помилка;
// - useComments(postId) повертає { comments, addComment }: comments — список
//   коментарів у тому самому вигляді, addComment — новий коментар:
//   addComment.mutate(text, { onSuccess }) надсилає його,
//   addComment.isPending — true, поки запит триває.
const hooksByTab = { fetch: fetchTab, axios: axiosTab, query: queryTab }

// Вкладки блогу: ті, для яких є хуки, тобто без вкладки React Router.
export const blogTabs = tabs.filter((tab) => tab.id in hooksByTab)

export function useApi() {
  return hooksByTab[useTab(blogTabs)]
}
