import { fetchBooks } from '@/api/books'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { books } from '../server/books'
import { server } from './server'

// Завдання 2, крок 5: fetchBooks перевіряє відповідь сервера схемою Zod.
describe('fetchBooks', () => {
  it('повертає книжки каталогу', async () => {
    await expect(fetchBooks(new AbortController().signal)).resolves.toEqual(
      books,
    )
  })

  it('відхиляє відповідь, у якій рік книжки — рядок', async () => {
    server.use(
      http.get('/api/books', () =>
        HttpResponse.json([{ ...books[0], year: '1911' }]),
      ),
    )

    await expect(fetchBooks(new AbortController().signal)).rejects.toThrow()
  })

  it('відхиляє відповідь, у якій жанр книжки не з каталогу', async () => {
    server.use(
      http.get('/api/books', () =>
        HttpResponse.json([{ ...books[0], genre: 'poetry' }]),
      ),
    )

    await expect(fetchBooks(new AbortController().signal)).rejects.toThrow()
  })
})
