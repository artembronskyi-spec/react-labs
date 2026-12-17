import { useState } from 'react'
import { sendSuggestion } from './api/books'
import { BookFilters } from './components/BookFilters'
import { BookList } from './components/BookList'
import { SuggestionForm } from './components/SuggestionForm'
import { filterBooks } from './filterBooks'
import { useBooks } from './hooks/useBooks'
import type { GenreFilter } from './types'

export function App() {
  const catalog = useBooks()
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState<GenreFilter>('all')
  // id книжок в обраному.
  const [favorites, setFavorites] = useState<Set<string>>(() => new Set())

  function toggleFavorite(id: string) {
    setFavorites((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  return (
    <>
      <header className="site-header">
        <h1>Бібліотека</h1>
        <p>Обране: {favorites.size}</p>
      </header>
      <main>
        <section aria-labelledby="catalog-title">
          <h2 id="catalog-title">Каталог</h2>
          <BookFilters
            query={query}
            genre={genre}
            onQueryChange={setQuery}
            onGenreChange={setGenre}
          />
          {catalog.status === 'loading' && <p>Завантажуємо книжки…</p>}
          {catalog.status === 'error' && (
            <div role="alert" className="load-error">
              <p>Не вдалося завантажити книжки. {catalog.message}</p>
              <button type="button" onClick={catalog.reload}>
                Спробувати ще
              </button>
            </div>
          )}
          {catalog.status === 'success' && (
            <BookList
              books={filterBooks(catalog.books, query, genre)}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
            />
          )}
        </section>
        <section aria-labelledby="suggestion-title">
          <h2 id="suggestion-title">Запропонувати книжку</h2>
          <SuggestionForm onSubmit={sendSuggestion} />
        </section>
      </main>
    </>
  )
}
