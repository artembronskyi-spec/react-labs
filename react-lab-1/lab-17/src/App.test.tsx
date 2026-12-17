import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { expectNoAxeViolations } from '../tests/axe'
import { server } from '../tests/server'
import { App } from './App'

const searchBox = () =>
  screen.getByRole('searchbox', { name: 'Пошук за назвою або автором' })
const genreSelect = () => screen.getByRole('combobox', { name: 'Жанр' })
const submitButton = () => screen.getByRole('button', { name: 'Запропонувати' })

describe('App', () => {
  it('показує текст завантаження, а потім дванадцять книжок', async () => {
    render(<App />)

    expect(screen.getByText('Завантажуємо книжки…')).toBeInTheDocument()
    expect(await screen.findAllByRole('article')).toHaveLength(12)
    expect(screen.getByRole('list')).toBeInTheDocument()
    expect(screen.queryByText('Завантажуємо книжки…')).not.toBeInTheDocument()
  })

  it('залишає в каталозі лише книжки, що відповідають пошуку', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('article')

    await user.type(searchBox(), 'Космос')

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()
    expect(
      screen.queryByRole('article', { name: 'Місто' }),
    ).not.toBeInTheDocument()
  })

  it('залишає в каталозі лише книжки обраного жанру', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('article')

    await user.selectOptions(genreSelect(), 'Наука')

    expect(screen.getAllByRole('article')).toHaveLength(3)
    expect(screen.getByRole('article', { name: 'Космос' })).toBeInTheDocument()
    expect(
      screen.queryByRole('article', { name: 'Місто' }),
    ).not.toBeInTheDocument()

    await user.selectOptions(genreSelect(), 'Усі жанри')

    expect(screen.getAllByRole('article')).toHaveLength(12)
  })

  it('змінює кількість книжок в обраному після натискання кнопки', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('article')

    expect(screen.getByText('Обране: 0')).toBeInTheDocument()

    const card = screen.getByRole('article', { name: 'Космос' })
    const button = within(card).getByRole('button', { name: 'В обране' })
    await user.click(button)

    expect(screen.getByText('Обране: 1')).toBeInTheDocument()
    expect(
      within(screen.getByRole('article', { name: 'Космос' })).getByRole(
        'button',
        { name: 'В обране', pressed: true },
      ),
    ).toBeInTheDocument()
  })

  it('показує помилку й завантажує книжки знову після «Спробувати ще»', async () => {
    server.use(
      http.get('/api/books', () => new HttpResponse(null, { status: 500 }), {
        once: true,
      }),
    )
    const user = userEvent.setup()
    render(<App />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Не вдалося завантажити книжки')

    await user.click(
      within(alert).getByRole('button', { name: 'Спробувати ще' }),
    )

    expect(await screen.findAllByRole('article')).toHaveLength(12)
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('не має порушень доступності після завантаження книжок', async () => {
    const { container } = render(<App />)
    await screen.findAllByRole('article')

    await expectNoAxeViolations(container)
  })

  it('не надсилає пропозицію, коли форму не заповнено', async () => {
    const user = userEvent.setup()
    render(<App />)
    await screen.findAllByRole('article')

    await user.click(submitButton())

    expect(screen.getByLabelText('Назва')).toBeInvalid()
    expect(screen.getByLabelText('Автор')).toBeInvalid()
    expect(screen.getByLabelText('Ваш email')).toBeInvalid()
  })
})
