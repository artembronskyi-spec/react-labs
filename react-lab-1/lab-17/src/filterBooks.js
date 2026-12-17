// Книжки, що відповідають пошуку і жанру. query шукається в назві й авторі
// без урахування регістру; порожній query підходить до всіх книжок.
// genre — жанр або 'all' (усі жанри).
export function filterBooks(books, query, genre) {
  const text = query.trim().toLowerCase()
  return books.filter(
    (book) =>
      (genre === 'all' || book.genre === genre) &&
      (book.title.toLowerCase().includes(text) ||
        book.author.toLowerCase().includes(text)),
  )
}
