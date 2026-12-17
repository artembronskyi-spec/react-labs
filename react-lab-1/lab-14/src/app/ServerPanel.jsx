import { useSyncExternalStore } from 'react'
import {
  defaultControls,
  getControls,
  setControl,
  subscribeToControls,
} from '../../server/controls.js'
import './ServerPanel.css'

const switches = [
  {
    name: 'delay',
    legend: 'Затримка',
    options: [
      ['normal', 'звичайна (0,1–0,4 с)'],
      ['uneven', 'нерівна (0,5–3 с)'],
    ],
  },
  {
    name: 'requests',
    legend: 'Наступні запити',
    options: [
      ['ok', 'успішні'],
      ['error500', 'помилка 500'],
      ['offline', 'сервер недоступний'],
    ],
  },
  {
    name: 'booking',
    legend: 'Наступне бронювання',
    options: [
      ['ok', 'успішне'],
      ['conflict', 'помилка 409: місця вже зайняті'],
    ],
  },
]

// Як заголовок панелі називає перемикач, який не в положенні за
// замовчуванням.
const changedNames = {
  uneven: 'нерівна затримка',
  error500: 'помилка 500',
  offline: 'сервер недоступний',
  conflict: 'наступне бронювання з помилкою 409',
}

// Панель «Навчальний сервер» під кожною сторінкою: перемикачі, з якими
// сервер (server/handlers.js) відповідає повільніше, з помилкою або не
// відповідає. Перемикачі лишаються після перезавантаження сторінки, тож
// заголовок панелі називає кожен, який не в положенні за замовчуванням.
// Блог з §4.3 показує панель без перемикача бронювання (bookings={false}).
export default function ServerPanel({ bookings = true }) {
  const controls = useSyncExternalStore(subscribeToControls, getControls)
  const shown = bookings
    ? switches
    : switches.filter((item) => item.name !== 'booking')
  const changed = shown
    .filter((item) => controls[item.name] !== defaultControls[item.name])
    .map((item) => changedNames[controls[item.name]])

  return (
    <details
      className={changed.length > 0 ? 'server-panel changed' : 'server-panel'}
    >
      <summary>
        Навчальний сервер{changed.length > 0 && `: ${changed.join(', ')}`}
      </summary>
      <p>
        На запити до /api відповідає Mock Service Worker у цьому браузері, а не
        справжній сервер (README.md).
      </p>
      {shown.map((item) => (
        <fieldset key={item.name}>
          <legend>{item.legend}</legend>
          {item.options.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name={`server-${item.name}`}
                value={value}
                checked={controls[item.name] === value}
                onChange={() => setControl(item.name, value)}
              />
              {label}
            </label>
          ))}
        </fieldset>
      ))}
    </details>
  )
}
