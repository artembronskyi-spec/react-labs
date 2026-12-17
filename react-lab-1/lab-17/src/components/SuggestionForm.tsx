import { useId, useState, type FormEvent } from 'react'
import type { Suggestion } from '../types'

const EMPTY: Suggestion = { title: '', author: '', email: '' }

type FieldName = keyof Suggestion
type Errors = Partial<Record<FieldName, string>>
type Status = 'idle' | 'sending' | 'sent' | 'failed'

type FieldProps = {
  label: string
  type?: string
  value: string
  error: string | undefined
  onChange: (value: string) => void
}

type SuggestionFormProps = {
  onSubmit: (suggestion: Suggestion) => Promise<void>
}

// Помилки заповнення: { назва поля: текст помилки }. Порожній об'єкт —
// помилок немає.
function validate(values: Suggestion): Errors {
  const errors: Errors = {}
  if (values.title.trim() === '') {
    errors.title = 'Вкажіть назву книжки'
  }
  if (values.author.trim() === '') {
    errors.author = 'Вкажіть автора'
  }
  if (values.email.trim() === '') {
    errors.email = 'Вкажіть email'
  } else if (!values.email.includes('@')) {
    errors.email = 'Email має містити символ @'
  }
  return errors
}

// Поле форми з підписом. Текст помилки пов'язаний з полем через
// aria-describedby, а саме поле позначене aria-invalid.
function Field({ label, type = 'text', value, error, onChange }: FieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}

// Форма «Запропонувати книжку». onSubmit отримує { title, author, email } і
// повертає проміс: поки він не виконався, кнопка недоступна.
export function SuggestionForm({ onSubmit }: SuggestionFormProps) {
  const [values, setValues] = useState<Suggestion>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<Status>('idle')

  function update(name: FieldName, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setStatus('sending')
    try {
      await onSubmit(values)
      setStatus('sent')
      setValues(EMPTY)
    } catch {
      setStatus('failed')
    }
  }

  return (
    <form className="suggestion-form" noValidate onSubmit={handleSubmit}>
      <Field
        label="Назва"
        value={values.title}
        error={errors.title}
        onChange={(value) => update('title', value)}
      />
      <Field
        label="Автор"
        value={values.author}
        error={errors.author}
        onChange={(value) => update('author', value)}
      />
      <Field
        label="Ваш email"
        type="email"
        value={values.email}
        error={errors.email}
        onChange={(value) => update('email', value)}
      />
      <button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Надсилаємо…' : 'Запропонувати'}
      </button>
      {status === 'sent' && (
        <p role="status">Дякуємо! Ми розглянемо вашу пропозицію.</p>
      )}
      {status === 'failed' && (
        <p role="alert">Не вдалося надіслати. Спробуйте ще раз.</p>
      )}
    </form>
  )
}
