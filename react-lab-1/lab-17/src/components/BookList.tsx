import type { Book } from '../types'
import { BookCard } from './BookCard'

type BookListProps = {
  books: Book[]
  favorites: ReadonlySet<string>
  onToggleFavorite: (id: string) => void
}

// Список карток. favorites — множина (Set) id книжок в обраному.
export function BookList({
  books,
  favorites,
  onToggleFavorite,
}: BookListProps) {
  if (books.length === 0) {
    return <p>Нічого не знайдено</p>
  }
  return (
    <ul className="book-list">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard
            book={book}
            isFavorite={favorites.has(book.id)}
            onToggleFavorite={onToggleFavorite}
          />
        </li>
      ))}
    </ul>
  )
}
