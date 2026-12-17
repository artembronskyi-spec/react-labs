import { useState } from 'react'
import HistoryButtons from './HistoryButtons.jsx'
import OrderBoard from './OrderBoard.jsx'
import OrderDetails from './OrderDetails.jsx'

/**
 * Частина сторінки з чергою: кнопки історії, «Деталі замовлення» й дошка,
 * усередині <main className="queue">. Зберігає id замовлення, відкритого в
 * «Деталях», — це найближчий спільний батько для «Деталей» і дошки.
 */
export default function QueuePanel() {
  // id замовлення, відкритого в «Деталях», або null. У історію не входить:
  // «Скасувати дію» не закриває й не відкриває «Деталі».
  const [openedId, setOpenedId] = useState(null)

  return (
    <main className="queue">
      <HistoryButtons />
      <OrderDetails orderId={openedId} onClose={() => setOpenedId(null)} />
      <OrderBoard onOpen={(order) => setOpenedId(order.id)} />
    </main>
  )
}
