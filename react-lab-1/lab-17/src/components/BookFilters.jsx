import { GENRE_LABELS } from '../genres'

// Пошук за назвою або автором і вибір жанру. Значення зберігає App.
export function BookFilters({ query, genre, onQueryChange, onGenreChange }) {
  return (
    <div className="filters">
      <label>
        Пошук за назвою або автором
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </label>
      <label>
        Жанр
        <select
          value={genre}
          onChange={(event) => onGenreChange(event.target.value)}
        >
          <option value="all">Усі жанри</option>
          {Object.entries(GENRE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
