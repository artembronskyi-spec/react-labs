![lab-17](https://github.com/artembronskyi-spec/react-labs/actions/workflows/lab-17.yml/badge.svg)

# ЛР-17. Тестування React-компонентів і TypeScript

Стартовий проєкт лабораторної роботи № 17 курсу «Розробка вебзастосунків на
React»: застосунок «Бібліотека» на JavaScript.
Інструкція: https://denysmatsevych.github.io/web-development-2026/react/labs/lab-17/

Каталог з дванадцяти книжок приходить з навчального сервера. Над ним — пошук
за назвою або автором і вибір жанру, на кожній картці — кнопка «В обране», а
в шапці — кількість книжок в обраному. Праворуч — форма «Запропонувати
книжку». У Завданні 1 ви пишете тести для чотирьох частин застосунку, у
Завданні 2 переводите застосунок на TypeScript так, щоб ці тести лишилися
зеленими.

## Навчальний сервер

На запити до `/api` відповідає не справжній сервер, а бібліотека Mock Service
Worker (MSW) у браузері: вона реєструє Service Worker — скрипт
`/mockServiceWorker.js`, який перехоплює запити сторінки й передає їх
обробникам з `server/handlers.ts`. Тому запити видно у вкладці **Network**, і
застосунок має дані навіть на Vercel. У тестах ті самі обробники працюють
через `msw/node` (`tests/server.ts`).

| Запит                                                      | Відповідь                                                |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| `GET /api/books`                                           | масив книжок `{ id, title, author, year, genre }`        |
| `POST /api/suggestions` з тілом `{ title, author, email }` | 201 `{ id }`; 400 `{ message }`, якщо якесь поле порожнє |

Жанри: `novel` (роман), `fantasy` (фентезі), `history` (історія), `science`
(наука). Сервер чекає перед кожною відповіддю 0,1–0,4 с, як справжній.

## Що вже є

- `src/` — застосунок: `App.jsx`, `api/books.js` (запити), `hooks/useBooks.js`
  (стан запиту каталогу), `filterBooks.js` (пошук і жанр), `genres.js`
  (назви жанрів) і `components/` (`BookFilters`, `BookList`, `BookCard`,
  `SuggestionForm`);
- `server/` — навчальний сервер;
- `example/StarRating.jsx` — компонент прикладу з §4.3;
- `tests/` — підготовка тестів (`setup.ts`, `server.ts`), перевірка axe
  (`axe.ts`), тести прикладу (`example/`) і готові тести до Завдання 2
  (`api.test.ts`, `types.test-d.tsx`);
- `checks/` — зламані версії застосунку й скрипт `npm run check:tests`.

Файли в `tests/`, `server/` і `checks/`, а також `vite.config.ts` і
`tsconfig.test.json` не змінюйте. Назви файлів у `src/`, їхні іменовані
експорти й назви пропсів теж не змінюйте: від них залежать зламані версії й
готові тести.

## Команди

`npm install` виконуйте в корені репозиторію `react-labs`, решту — у теці
`lab-17/`:

- `npm run dev`: dev-сервер на http://localhost:5173
- `npm test`: ваші тести (`src/**/*.test.*`) і тести прикладу в режимі
  спостереження; `q` — вихід
- `npm test -- src/components/BookCard`: лише тести цього файлу
- `npm test -- --run`: тести один раз
- `npm run check:tests`: ваші тести на справжньому коді й на кожній зламаній
  версії; приблизно 20–30 с
- `npm run test:given`: готовий тест `tests/api.test.ts` до кроку 5
  Завдання 2; до цього кроку він не проходить
- `npm run lint`: ESLint
- `npm run format:check`: перевірка форматування Prettier
- `npm run build`: production-збірка в `dist/`
- `npm run preview`: сервер для збірки з `dist/`

Команди `npm run typecheck` і `npm run test:types` ви додасте в Завданні 2.
