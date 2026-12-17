import { createContext, use } from 'react'
import { createStore, useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/**
 * Контексти черги замовлень і хуки, які їх читають.
 *
 * Контексти передають сховище Zustand, а не сам стан: компонент читає зі
 * сховища потрібну йому частину через селектор і рендериться знову, лише
 * коли ця частина змінилася.
 *
 *   QueueContext          сховище черги;
 *   QueueDispatchContext  те саме сховище для хука useQueueDispatch.
 */
export const QueueContext = createContext(null)
export const QueueDispatchContext = createContext(null)

// Селектори не залежать від рендера, тому живуть поза хуками.
const selectQueue = (state) => ({
  queue: state.history.present,
  canUndo: state.history.past.length > 0,
  canRedo: state.history.future.length > 0,
})
const selectDispatch = (state) => state.dispatch

// Сховище-заглушка, щоб useStore викликався завжди, навіть коли провайдера
// немає: тоді хук одразу після цього кидає зрозумілу помилку.
const missingStore = createStore(() => ({
  history: { past: [], present: null, future: [] },
  dispatch: () => {},
}))

/** { queue, canUndo, canRedo } з найближчого QueueProvider. */
export function useQueue() {
  const store = use(QueueContext)
  const value = useStore(store ?? missingStore, useShallow(selectQueue))
  if (store === null) {
    throw new Error('useQueue must be used within a QueueProvider')
  }
  return value
}

/** dispatch ред'юсера черги з найближчого QueueProvider. */
export function useQueueDispatch() {
  const store = use(QueueDispatchContext)
  const dispatch = useStore(store ?? missingStore, selectDispatch)
  if (store === null) {
    throw new Error('useQueueDispatch must be used within a QueueProvider')
  }
  return dispatch
}
