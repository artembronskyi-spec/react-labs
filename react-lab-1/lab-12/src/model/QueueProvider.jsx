import { useState } from 'react'
import { createStore } from 'zustand'
import { loadOrders } from '../data/orders.js'
import { QueueContext, QueueDispatchContext } from './queueContext.js'
import { createInitialState, queueReducer } from './queueReducer.js'
import { createHistory, withUndo } from './withUndo.js'

// Створюється один раз, під час імпорту: у кожному сховищі ред'юсер той самий.
const undoableQueue = withUndo(queueReducer)

// Одне сховище на провайдер: інакше всі сторінки й тести ділили б одну
// чергу. dispatch обчислює нову історію тим самим ред'юсером, що й раніше.
function createQueueStore() {
  return createStore((set) => ({
    history: createHistory(createInitialState(loadOrders())),
    dispatch: (action) =>
      set((state) => {
        const history = undoableQueue(state.history, action)
        return history === state.history ? state : { history }
      }),
  }))
}

/**
 * Створює сховище черги на час свого життя й передає його через контексти
 * компонентам, отриманим як children.
 */
export default function QueueProvider({ children }) {
  const [store] = useState(createQueueStore)

  return (
    <QueueContext value={store}>
      <QueueDispatchContext value={store}>{children}</QueueDispatchContext>
    </QueueContext>
  )
}
