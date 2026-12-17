import { useId } from 'react'

const STARS = [1, 2, 3, 4, 5]

// Оцінка від 1 до 5 зірок: група з п'яти перемикачів (radio) під спільним
// підписом (legend). value — обрана оцінка або null; onChange(оцінка)
// викликається, коли користувач обирає іншу.
export function StarRating({ label, value, onChange }) {
  const name = useId()
  return (
    <fieldset className="star-rating">
      <legend>{label}</legend>
      {STARS.map((stars) => (
        <label key={stars}>
          <input
            type="radio"
            name={name}
            value={stars}
            checked={value === stars}
            onChange={() => onChange(stars)}
          />
          {stars} з 5
        </label>
      ))}
    </fieldset>
  )
}
