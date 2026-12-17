import { useReducer } from 'react'
import { loadOrders } from '../data/orders.js'
import { QueueContext, QueueDispatchContext } from './queueContext.js'
import { createInitialState, queueReducer } from './queueReducer.js'
import { createHistory, withUndo } from './withUndo.js'

// Створюється один раз, під час імпорту: у кожному рендері провайдера
// ред'юсер той самий.
const undoableQueue = withUndo(queueReducer)

/**
 * Зберігає чергу замовлень і передає її через контексти компонентам,
 * отриманим як children. Сам нічого не рендерить, крім children.
 */
export default function QueueProvider({ children }) {
  const [history, dispatch] = useReducer(undoableQueue, null, () =>
    createHistory(createInitialState(loadOrders())),
  )

  return (
    <QueueContext
      value={{
        queue: history.present,
        canUndo: history.past.length > 0,
        canRedo: history.future.length > 0,
      }}
    >
      <QueueDispatchContext value={dispatch}>{children}</QueueDispatchContext>
    </QueueContext>
  )
}
