import { BookCard } from '@/components/BookCard'

// Список карток. favorites — множина (Set) id книжок в обраному.
export function BookList({ books, favorites, onToggleFavorite }) {
  if (books.length === 0) {
    return <p>Нічого не знайдено</p>
  }
  return (
    <div className="book-list">
      {books.map((book) => (
        <li key={book.id}>
          <BookCard
            book={book}
            isFavorite={favorites.has(book.id)}
            onToggleFavorite={onToggleFavorite}
          />
        </li>
      ))}
    </div>
  )
}
