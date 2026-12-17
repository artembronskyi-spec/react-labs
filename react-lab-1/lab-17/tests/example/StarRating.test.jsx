import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StarRating } from '../../example/StarRating'
import { expectNoAxeViolations } from '../axe'

describe('StarRating', () => {
  it('показує підпис і п’ять варіантів оцінки', () => {
    render(<StarRating label="Оцінка книжки" value={null} onChange={vi.fn()} />)

    const group = screen.getByRole('group', { name: 'Оцінка книжки' })
    expect(group).toBeInTheDocument()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(screen.getByRole('radio', { name: '1 з 5' })).toBeInTheDocument()
  })

  it('позначає оцінку, передану у value', () => {
    render(<StarRating label="Оцінка книжки" value={4} onChange={vi.fn()} />)

    expect(screen.getByRole('radio', { name: '4 з 5' })).toBeChecked()
    expect(screen.getByRole('radio', { name: '3 з 5' })).not.toBeChecked()
  })

  it('передає в onChange оцінку, яку обрали мишею', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <StarRating label="Оцінка книжки" value={null} onChange={onChange} />,
    )

    await user.click(screen.getByRole('radio', { name: '3 з 5' }))

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('обирає наступну оцінку стрілкою праворуч', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<StarRating label="Оцінка книжки" value={2} onChange={onChange} />)

    await user.tab()
    expect(screen.getByRole('radio', { name: '2 з 5' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')

    expect(onChange).toHaveBeenCalledWith(3)
  })

  it('не має порушень доступності', async () => {
    const { container } = render(
      <StarRating label="Оцінка книжки" value={2} onChange={vi.fn()} />,
    )

    await expectNoAxeViolations(container)
  })
})
