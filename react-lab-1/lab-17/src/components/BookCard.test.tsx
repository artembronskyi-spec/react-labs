import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Book } from '../types'
import { BookCard } from './BookCard'

const BOOK: Book = {
  id: 'cosmos',
  title: 'Космос',
  author: 'Карл Саган',
  year: 1980,
  genre: 'science',
}

const favoriteButton = () => screen.getByRole('button', { name: 'В обране' })

describe('BookCard', () => {
  it('показує назву книжки заголовком', () => {
    render(
      <BookCard book={BOOK} isFavorite={false} onToggleFavorite={vi.fn()} />,
    )

    expect(screen.getByRole('heading', { name: 'Космос' })).toBeInTheDocument()
  })

  it('показує автора, рік видання і жанр книжки', () => {
    render(
      <BookCard book={BOOK} isFavorite={false} onToggleFavorite={vi.fn()} />,
    )

    expect(screen.getByText('Карл Саган, 1980')).toBeInTheDocument()
    expect(screen.getByText('Наука')).toBeInTheDocument()
  })

  it('позначає кнопку натиснутою, коли книжка в обраному', () => {
    render(<BookCard book={BOOK} isFavorite onToggleFavorite={vi.fn()} />)

    expect(
      screen.getByRole('button', { name: 'В обране', pressed: true }),
    ).toBeInTheDocument()
  })

  it('позначає кнопку ненатиснутою, коли книжки немає в обраному', () => {
    const { rerender } = render(
      <BookCard book={BOOK} isFavorite={false} onToggleFavorite={vi.fn()} />,
    )

    expect(
      screen.getByRole('button', { name: 'В обране', pressed: false }),
    ).toBeInTheDocument()

    rerender(<BookCard book={BOOK} isFavorite onToggleFavorite={vi.fn()} />)

    expect(
      screen.getByRole('button', { name: 'В обране', pressed: true }),
    ).toBeInTheDocument()
  })

  it('викликає onToggleFavorite з id книжки', async () => {
    const user = userEvent.setup()
    const onToggleFavorite = vi.fn()
    render(
      <BookCard
        book={BOOK}
        isFavorite={false}
        onToggleFavorite={onToggleFavorite}
      />,
    )

    await user.click(favoriteButton())

    expect(onToggleFavorite).toHaveBeenCalledTimes(1)
    expect(onToggleFavorite).toHaveBeenCalledWith('cosmos')
  })
})
