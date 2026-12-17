import type { z } from 'zod'
import type { BookSchema, GenreSchema } from './api/books'

export type Genre = z.infer<typeof GenreSchema>
export type Book = z.infer<typeof BookSchema>
export type GenreFilter = Genre | 'all'
export type Suggestion = { title: string; author: string; email: string }
