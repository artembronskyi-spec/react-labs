import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { expectNoAxeViolations } from '../../tests/axe'
import { SuggestionForm } from './SuggestionForm'

const onSubmit = () => vi.fn().mockResolvedValue(undefined)
const submitButton = () => screen.getByRole('button', { name: 'Запропонувати' })

describe('SuggestionForm', () => {
  it('позначає кожне поле невалідним і показує текст помилки', async () => {
    const user = userEvent.setup()
    render(<SuggestionForm onSubmit={onSubmit()} />)

    await user.click(submitButton())

    const title = screen.getByLabelText('Назва')
    expect(title).toBeInvalid()
    expect(title).toHaveAccessibleDescription('Вкажіть назву книжки')

    const author = screen.getByLabelText('Автор')
    expect(author).toBeInvalid()
    expect(author).toHaveAccessibleDescription('Вкажіть автора')

    const email = screen.getByLabelText('Ваш email')
    expect(email).toBeInvalid()
    expect(email).toHaveAccessibleDescription('Вкажіть email')
  })

  it('не надсилає форму без автора', async () => {
    const user = userEvent.setup()
    const handleSubmit = onSubmit()
    render(<SuggestionForm onSubmit={handleSubmit} />)

    await user.type(screen.getByLabelText('Назва'), 'Космос')
    await user.type(screen.getByLabelText('Ваш email'), 'reader@example.com')
    await user.click(submitButton())

    expect(handleSubmit).not.toHaveBeenCalled()
    expect(screen.getByLabelText('Автор')).toBeInvalid()
  })

  it('надсилає заповнену форму й показує подяку', async () => {
    const user = userEvent.setup()
    const handleSubmit = onSubmit()
    render(<SuggestionForm onSubmit={handleSubmit} />)

    await user.type(screen.getByLabelText('Назва'), 'Космос')
    await user.type(screen.getByLabelText('Автор'), 'Карл Саган')
    await user.type(screen.getByLabelText('Ваш email'), 'reader@example.com')
    await user.click(submitButton())

    expect(handleSubmit).toHaveBeenCalledTimes(1)
    expect(handleSubmit).toHaveBeenCalledWith({
      title: 'Космос',
      author: 'Карл Саган',
      email: 'reader@example.com',
    })
    expect(await screen.findByRole('status')).toHaveTextContent('Дякуємо')
  })

  it('не має порушень доступності, коли показані помилки', async () => {
    const user = userEvent.setup()
    const { container } = render(<SuggestionForm onSubmit={onSubmit()} />)

    await user.click(submitButton())

    await expectNoAxeViolations(container)
  })
})
