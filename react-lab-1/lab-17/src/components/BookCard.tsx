import { useId } from 'react'
import type { Book } from '../types'
import { GENRE_LABELS } from '../genres'

type BookCardProps = {
  book: Book
  isFavorite: boolean
  onToggleFavorite: (id: string) => void
}

// Картка книжки. Кнопка «В обране» натиснута (aria-pressed), коли книжка
// в обраному; натискання викликає onToggleFavorite(id книжки).
export function BookCard({
  book,
  isFavorite,
  onToggleFavorite,
}: BookCardProps) {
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
        onClick={() => onToggleFavorite(book.id)}
      >
        <span aria-hidden="true">{isFavorite ? '★' : '☆'}</span> В обране
      </button>
    </article>
  )
}
