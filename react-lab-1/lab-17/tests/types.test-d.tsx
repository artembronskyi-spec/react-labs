import { fetchBooks } from '@/api/books'
import { BookCard } from '@/components/BookCard'
import { SuggestionForm } from '@/components/SuggestionForm'
import { filterBooks } from '@/filterBooks'
import { useBooks } from '@/hooks/useBooks'
import type { Book, Genre } from '@/types'
import type { ComponentProps } from 'react'
import { describe, expectTypeOf, test } from 'vitest'

// Завдання 2: готові тести типів (npm run test:types). Vitest їх не
// запускає, а лише перевіряє типи. Тести перевіряють, які типи вийшли, а не
// як їх записано: type чи interface, z.infer чи вручну — неважливо.

type GenreValues = 'novel' | 'fantasy' | 'history' | 'science'

describe('типи даних (src/types.ts)', () => {
  test('Genre — чотири жанри каталогу, а не будь-який рядок', () => {
    expectTypeOf<Genre>().toEqualTypeOf<GenreValues>()
  })

  test('Book — книжка з сервера', () => {
    expectTypeOf<Book>().toEqualTypeOf<{
      id: string
      title: string
      author: string
      year: number
      genre: GenreValues
    }>()
  })
})

describe('fetchBooks', () => {
  test('повертає проміс масиву книжок', () => {
    expectTypeOf(fetchBooks).returns.resolves.toEqualTypeOf<Book[]>()
  })
})

describe('filterBooks', () => {
  test('приймає рядок пошуку і жанр або all', () => {
    expectTypeOf(filterBooks).parameter(1).toEqualTypeOf<string>()
    expectTypeOf(filterBooks).parameter(2).toEqualTypeOf<GenreValues | 'all'>()
  })

  test('повертає масив книжок', () => {
    expectTypeOf(filterBooks).returns.toEqualTypeOf<Book[]>()
  })
})

describe('BookCard', () => {
  type Props = ComponentProps<typeof BookCard>

  test("book — обов'язковий проп типу Book", () => {
    expectTypeOf<Pick<Props, 'book'>>().toEqualTypeOf<{ book: Book }>()
  })

  test('isFavorite — boolean, onToggleFavorite отримує id книжки', () => {
    expectTypeOf<Props['isFavorite']>().toEqualTypeOf<boolean>()
    expectTypeOf<Props['onToggleFavorite']>()
      .parameter(0)
      .toEqualTypeOf<string>()
  })
})

describe('SuggestionForm', () => {
  test('onSubmit отримує назву, автора й email', () => {
    expectTypeOf<ComponentProps<typeof SuggestionForm>['onSubmit']>()
      .parameter(0)
      .toEqualTypeOf<{ title: string; author: string; email: string }>()
  })
})

describe('useBooks', () => {
  type Result = ReturnType<typeof useBooks>

  test('status — один із трьох станів запиту', () => {
    expectTypeOf<Result['status']>().toEqualTypeOf<
      'loading' | 'error' | 'success'
    >()
  })

  test('books є лише після перевірки status', () => {
    expectTypeOf<Result>().not.toBeAny()
    expectTypeOf<Result>().not.toHaveProperty('books')
    expectTypeOf<
      Extract<Result, { status: 'success' }>['books']
    >().toEqualTypeOf<Book[]>()
    expectTypeOf<
      Extract<Result, { status: 'error' }>['message']
    >().toEqualTypeOf<string>()
  })

  test('reload — функція без параметрів', () => {
    expectTypeOf<Result['reload']>().toEqualTypeOf<() => void>()
  })
})
