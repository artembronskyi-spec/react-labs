import { createContext, use } from 'react'

/**
 * Контексти черги замовлень і хуки, які їх читають.
 *
 * §4.4. Два контексти, кожен через createContext(null):
 *   QueueContext          значення — { queue, canUndo, canRedo }: стан
 *                         черги (present з історії) і чи є що скасувати
 *                         й повторити;
 *   QueueDispatchContext  значення — dispatch ред'юсера черги.
 *
 * §4.5. Хуки для компонентів. Кожен читає свій контекст, а якщо компонент
 * рендериться не всередині <QueueProvider>, кидає помилку, у тексті якої
 * названо QueueProvider.
 */
export const QueueContext = createContext(null)
export const QueueDispatchContext = createContext(null)

/** { queue, canUndo, canRedo } з найближчого QueueProvider. */
export function useQueue() {
  const value = use(QueueContext)
  if (value === null) {
    throw new Error('useQueue must be used within a QueueProvider')
  }
  return value
}

/** dispatch ред'юсера черги з найближчого QueueProvider. */
export function useQueueDispatch() {
  const dispatch = use(QueueDispatchContext)
  if (dispatch === null) {
    throw new Error('useQueueDispatch must be used within a QueueProvider')
  }
  return dispatch
}
