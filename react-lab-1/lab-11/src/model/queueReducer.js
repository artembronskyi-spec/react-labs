/**
 * Ред'юсер черги замовлень. Його написав колега; у нього черга працює.
 *
 * Стан нормалізований:
 *   {
 *     orders: {
 *       byId: { [id]: { id, number, status, customerId, items } },
 *       ids: [id, ...], // порядок надходження замовлень
 *     },
 *     customers: {
 *       byId: { [id]: { id, name } },
 *       ids: [id, ...],
 *     },
 *     lastNumber, // номер останнього замовлення
 *   }
 *
 * Дії — події на сторінці:
 *   { type: 'order_placed', order: { id, customer: { id, name }, items } }
 *       бариста надіслав нове замовлення з форми. Номер і статус 'new'
 *       дає ред'юсер, кожен напій отримує done: false. id замовлення й
 *       гостя створює обробник події.
 *   { type: 'item_toggled', orderId, itemId }
 *       бариста відмітив напій готовим або зняв позначку
 *   { type: 'order_advanced', orderId }
 *       бариста натиснув «Почати», «Готово» чи «Видати»: замовлення
 *       переходить у наступну колонку
 *   { type: 'order_cancelled', orderId }
 *       бариста натиснув «Скасувати замовлення»
 *   { type: 'customer_renamed', customerId, name }
 *       бариста виправив ім'я гостя в «Деталях»
 *
 * Компоненти й тести читають стан лише через selectColumn і selectOrder
 * унизу файлу.
 */

const nextStatus = { new: 'brewing', brewing: 'ready', ready: 'served' }

/** Початковий нормалізований стан черги з вкладених замовлень loadOrders(). */
export function createInitialState(orders) {
  const ordersById = {}
  const orderIds = []
  const customersById = {}
  const customerIds = []
  let lastNumber = 0

  for (const order of orders) {
    const { customer, ...rest } = order
    ordersById[order.id] = { ...rest, customerId: customer.id }
    orderIds.push(order.id)

    if (!customersById[customer.id]) {
      customersById[customer.id] = { id: customer.id, name: customer.name }
      customerIds.push(customer.id)
    }

    if (order.number > lastNumber) lastNumber = order.number
  }

  return {
    orders: { byId: ordersById, ids: orderIds },
    customers: { byId: customersById, ids: customerIds },
    lastNumber,
  }
}

export function queueReducer(state, action) {
  switch (action.type) {
    case 'order_placed': {
      const number = state.lastNumber + 1
      const { id, customer, items } = action.order
      const order = {
        id,
        number,
        status: 'new',
        customerId: customer.id,
        items: items.map((item) => ({ ...item, done: false })),
      }

      let customers = state.customers
      if (!customers.byId[customer.id]) {
        customers = {
          byId: {
            ...customers.byId,
            [customer.id]: { id: customer.id, name: customer.name },
          },
          ids: [...customers.ids, customer.id],
        }
      }

      return {
        ...state,
        lastNumber: number,
        orders: {
          byId: { ...state.orders.byId, [order.id]: order },
          ids: [...state.orders.ids, order.id],
        },
        customers,
      }
    }
    case 'item_toggled': {
      const order = state.orders.byId[action.orderId]
      if (!order) return state
      const updated = {
        ...order,
        items: order.items.map((item) =>
          item.id === action.itemId ? { ...item, done: !item.done } : item,
        ),
      }
      return {
        ...state,
        orders: {
          ...state.orders,
          byId: { ...state.orders.byId, [order.id]: updated },
        },
      }
    }
    case 'order_advanced': {
      const order = state.orders.byId[action.orderId]
      if (!order) return state
      const updated = { ...order, status: nextStatus[order.status] }
      return {
        ...state,
        orders: {
          ...state.orders,
          byId: { ...state.orders.byId, [order.id]: updated },
        },
      }
    }
    case 'order_cancelled': {
      if (!state.orders.byId[action.orderId]) return state
      const byId = { ...state.orders.byId }
      delete byId[action.orderId]
      return {
        ...state,
        orders: {
          ...state.orders,
          byId,
          ids: state.orders.ids.filter((id) => id !== action.orderId),
        },
      }
    }
    case 'customer_renamed': {
      const customer = state.customers.byId[action.customerId]
      if (!customer) return state
      return {
        ...state,
        customers: {
          ...state.customers,
          byId: {
            ...state.customers.byId,
            [action.customerId]: { ...customer, name: action.name },
          },
        },
      }
    }
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

function expandOrder(state, order) {
  if (!order) return undefined
  const { customerId, ...rest } = order
  return { ...rest, customer: state.customers.byId[customerId] }
}

/**
 * Замовлення однієї колонки (status) у порядку надходження, кожне разом із
 * гостем і напоями.
 */
export function selectColumn(state, status) {
  return state.orders.ids
    .map((id) => state.orders.byId[id])
    .filter((order) => order.status === status)
    .map((order) => expandOrder(state, order))
}

/** Замовлення за id разом із гостем і напоями; undefined, якщо його немає. */
export function selectOrder(state, id) {
  return expandOrder(state, state.orders.byId[id])
}
