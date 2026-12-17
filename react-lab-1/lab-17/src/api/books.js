// Запити до навчального сервера.

// Каталог книжок. signal скасовує запит, коли компонент демонтується.
export async function fetchBooks(signal) {
  const response = await fetch('/api/books', { signal })
  if (!response.ok) {
    throw new Error(`Сервер відповів ${response.status}`)
  }
  return response.json()
}

// Пропозиція книжки: { title, author, email }.
export async function sendSuggestion(suggestion) {
  const response = await fetch('/api/suggestions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(suggestion),
  })
  if (!response.ok) {
    throw new Error(`Сервер відповів ${response.status}`)
  }
}
