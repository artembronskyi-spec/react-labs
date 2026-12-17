Тема: [React] ЛР-13: React Router, захищені маршрути й ліниве завантаження

GitHub repository: https://github.com/artembronskyi-spec/react-labs/tree/main/react-lab-1/lab-13
Vercel: не задеплоєно (на цьому комп'ютері Vercel CLI авторизований під іншим акаунтом, а не під акаунтом Артема)

1. Тести

`npm test -- --run` у теці lab-13: Test Files 4 passed (4), Tests 20 passed (20).

2. Перевірки

`npm run lint`, `npm run format:check`, `npm run build`:

- npm run lint — без помилок і попереджень;
- npm run format:check — All matched files use Prettier code style!;
- npm run build — ✓ built, без помилок.

3. Вимірювання

Обидві таблиці заповнено в `MEASUREMENTS.md`. Нижче вони наведені повністю.

Файли збірки:

| Коли       | Файл                    | Розмір, kB | gzip, kB |
| ---------- | ----------------------- | ---------- | -------- |
| після §4.6 | index-4I-Yt2Fo.js       | 355.33     | 113.80   |
| після §4.7 | index-uU4QvEkW.js       | 330.38     | 104.73   |
| після §4.7 | BookingPage-B2DjngGA.js | 1.96       | 1.01     |
| після §4.7 | TicketsPage-BYneEdi0.js | 24.77      | 9.54     |
| після §4.7 | tickets-a_DTyaRq.js     | 0.74       | 0.43     |

Які JS-файли завантажує браузер:

| Хто відкриває | Адреса             | `BookingPage-….js` | `TicketsPage-….js` |
| ------------- | ------------------ | ------------------ | ------------------ |
| гість         | `/`                | ні                 | ні                 |
| гість         | `/account/tickets` | ні                 | так                |
| глядач        | `/account/tickets` | ні                 | так                |

Гість, який відкриває `/account/tickets`, потрапляє на `/login?redirectTo=%2Faccount%2Ftickets`, але браузер усе одно завантажує `TicketsPage-….js`: React Router зіставляє адресу з лінивим маршрутом і завантажує його код до того, як middleware `requireUser` зупинить перехід. Тому ліниве завантаження зменшує початковий обсяг коду, але не захищає сторінку: дані сервер має перевіряти сам на кожному запиті.

4. Що зроблено в кожному завданні

§4.3. Розбір блогу
Розібрано приклад у `example/`: маршрути як масив об'єктів, макет із `<Outlet />`, індексний маршрут, динамічний сегмент `:postId`, `<Link>`/`<NavLink>`, маршрут `*`, middleware з `redirect`, лінивий маршрут і `HydrateFallback`, а також той самий блог у декларативному режимі через `<Routes>` і `<Route>`. Файли `example/` у комітах не змінювалися.

§4.4. Маршрути й спільний макет
`RootLayout` замінив звичайні `<a>` на `Link` і `NavLink`, а в `<main>` вставив `<Outlet />`. У `routes.js` маршрут `/` став батьківським із `Component: RootLayout`; у його `children` додано індексний `MoviesPage`, публічні `movies/:movieId`, `schedule`, `login` і останній `*` із `NotFoundPage`. `MoviePage` читає `movieId` через `useParams()`, тож фільм, розклад, вхід і 404 відкриваються під спільною шапкою.

§4.5. Вкладені маршрути кабінету й бронювання
`AccountLayout` показує `<Outlet />`, а в `routes.js` з'явився вкладений маршрут `account` із макетом `AccountLayout` і дітьми: індексним `ProfilePage` та `tickets` із `TicketsPage`. У меню кабінету `NavLink` «Профіль» отримав `end`, щоб він був позначений лише на `/account`. Додано маршрут `booking/:sessionId`; `BookingPage` читає `sessionId` з `useParams()`, а після `bookSeats(…)` переходить через `useNavigate()` на `/account/tickets`.

§4.6. Захищені маршрути
У `authMiddleware.js` реалізовано `requireUser`: гостя він перенаправляє на `/login?redirectTo=…`, де `redirectTo` — закодовані `pathname` і `search` адреси, яку він відкривав. Маршрут без `path` із `middleware: [requireUser]` закриває одразу `booking/:sessionId` і весь `account`, а `HydrateFallback` кореневого маршруту показується, поки middleware працює до першого рендеру. `LoginPage` читає `redirectTo`, пропускає його через `safeRedirect` і переходить із `replace: true`; `guestOnly` не пускає вже залогіненого користувача на «Вхід», а «Вийти» після `signOut()` переходить на `/`.

§4.7. Ліниві маршрути
Маршрути `booking/:sessionId` і `tickets` замість звичайного імпорту `Component` отримали `lazy` з асинхронним `import()`, тому Vite виніс `BookingPage` і `TicketsPage` в окремі файли збірки, а спільний для них модуль `tickets` — ще в один файл. Головний файл збірки зменшився з 355.33 kB (113.80 kB gzip) до 330.38 kB (104.73 kB gzip). Вимірювання в `MEASUREMENTS.md` показують, що гість, який відкриває `/account/tickets`, усе одно завантажує код `TicketsPage` до зупинки middleware, тож ліниве завантаження — оптимізація швидкості, а не захист.

5. AI

Використовував AI-асистента OpenCode (модель DeepSeek V4.1 Flash Free) 17.12.2026: він допомагав писати код маршрутів, middleware, лінивих імпортів і `vercel.json`, пояснював поняття (вкладені маршрути, middleware, safeRedirect, ліниве завантаження), запускав тести, lint, format:check і build, допомагав із комітами та підготовкою цього звіту.

6. Висновок

Найскладніше було узгодити захист маршрутів із поверненням після входу: `redirectTo` треба закодувати в query, а потім пропустити через `safeRedirect`, бо адреса з адресного рядка може вести на чужий сайт. Також важливо було зрозуміти, що middleware маршруту працює до рендеру сторінки, але лінивий код маршруту може завантажитися ще до його перевірки, і що Vercel для SPA потребує `vercel.json` із rewrites на `index.html`.
