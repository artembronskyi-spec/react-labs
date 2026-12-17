import { describe, expect, it } from 'vitest'
import type { Book } from './types'
import { filterBooks } from './filterBooks'

const BOOKS: Book[] = [
  {
    id: 'dune',
    title: 'Дюна',
    author: 'Френк Герберт',
    year: 1965,
    genre: 'science',
  },
  {
    id: 'hobbit',
    title: 'Гобіт, або Туди і звідти',
    author: 'Джон Роналд Руел Толкін',
    year: 1937,
    genre: 'fantasy',
  },
  {
    id: 'city',
    title: 'Місто',
    author: 'Валер’ян Підмогильний',
    year: 1928,
    genre: 'novel',
  },
  {
    id: 'sapiens',
    title: 'Sapiens. Людина розумна',
    author: 'Юваль Ной Харарі',
    year: 2011,
    genre: 'history',
  },
]

function titles(books: Book[]) {
  return books.map((book) => book.title)
}

describe('filterBooks', () => {
  it('знаходить книжку за частиною назви', () => {
    expect(titles(filterBooks(BOOKS, 'юн', 'all'))).toEqual(['Дюна'])
  })

  it('знаходить книжку за частиною імені автора', () => {
    expect(titles(filterBooks(BOOKS, 'підмог', 'all'))).toEqual(['Місто'])
  })

  it('не залежить від регістру пошуку', () => {
    expect(titles(filterBooks(BOOKS, 'ДЮНА', 'all'))).toEqual(['Дюна'])
    expect(titles(filterBooks(BOOKS, 'тОлКіН', 'all'))).toEqual([
      'Гобіт, або Туди і звідти',
    ])
  })

  it('залишає лише книжки обраного жанру', () => {
    expect(titles(filterBooks(BOOKS, '', 'fantasy'))).toEqual([
      'Гобіт, або Туди і звідти',
    ])
  })

  it('застосовує пошук і жанр разом', () => {
    expect(titles(filterBooks(BOOKS, 'місто', 'novel'))).toEqual(['Місто'])
    expect(titles(filterBooks(BOOKS, 'гобіт', 'novel'))).toEqual([])
  })

  it('повертає всі книжки без пошуку й з жанром all', () => {
    expect(titles(filterBooks(BOOKS, '', 'all'))).toEqual(titles(BOOKS))
  })
})
