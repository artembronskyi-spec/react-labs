import { useState } from 'react'
import { StopListContext } from './stopListContext.js'

/**
 * Зберігає стоп-лист у стані й передає { stopped, toggle } через
 * StopListContext компонентам, отриманим як children. На початку стоп-лист
 * порожній.
 */
export default function StopListProvider({ children }) {
  const [stopped, setStopped] = useState([])

  function toggle(name) {
    setStopped((prev) =>
      prev.includes(name)
        ? prev.filter((entry) => entry !== name)
        : [...prev, name],
    )
  }

  return (
    <StopListContext value={{ stopped, toggle }}>{children}</StopListContext>
  )
}
