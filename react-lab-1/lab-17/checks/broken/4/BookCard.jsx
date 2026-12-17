import { useId } from 'react'
import { GENRE_LABELS } from '@/genres'

// Картка книжки. Кнопка «В обране» натиснута (aria-pressed), коли книжка
// в обраному; натискання викликає onToggleFavorite(id книжки).
export function BookCard({ book, isFavorite, onToggleFavorite }) {
  const titleId = useId()
  return (
    <article className="book-card" aria-labelledby={titleId}>
      <h3 id={titleId}>{book.title}</h3>
      <p>
        {book.author}, {book.year}
      </p>
      <p className="book-genre">{GENRE_LABELS[book.genre]}</p>
      <button
        type="button"
        className="favorite-button"
        aria-pressed={isFavorite}
        onClick={() => onToggleFavorite(book.title)}
      >
        <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span> В обране
      </button>
    </article>
  )
}
