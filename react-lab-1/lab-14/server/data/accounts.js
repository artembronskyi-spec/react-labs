// Облікові записи глядачів. Вони є лише на сервері: сайт отримує
// користувача й токен у відповідь на POST /api/login (handlers.js).
export const accounts = [
  {
    email: 'glyadach@kino.test',
    password: 'kino2026',
    name: 'Глядач',
    role: 'viewer',
  },
  {
    email: 'kinoman@kino.test',
    password: 'kino2026',
    name: 'Кіноман',
    role: 'viewer',
  },
]
