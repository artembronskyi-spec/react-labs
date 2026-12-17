import type { Book, GenreFilter } from './types'

// Книжки, що відповідають пошуку і жанру. query шукається в назві й авторі
// без урахування регістру; порожній query підходить до всіх книжок.
// genre — жанр або 'all' (усі жанри).
export function filterBooks(
  books: Book[],
  query: string,
  genre: GenreFilter,
): Book[] {
  const text = query.trim().toLowerCase()
  return books.filter(
    (book) =>
      (genre === 'all' || book.genre === genre) &&
      (book.title.toLowerCase().includes(text) ||
        book.author.toLowerCase().includes(text)),
  )
}
