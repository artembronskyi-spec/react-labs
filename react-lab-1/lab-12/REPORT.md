Тема: [React] ЛР-12: Context API і prop drilling

GitHub repository: https://github.com/artembronskyi-spec/react-labs/tree/main/react-lab-1/lab-12
Vercel: не задеплоєно (для lab-12 у репозиторії немає налаштованого проєкту Vercel)

1. Тести

`npx vitest run` у теці lab-12: Test Files 6 passed (6), Tests 29 passed (29).

2. Перевірки

`npm run lint`, `npm run format:check`, `npm run build`:

- npm run lint — без помилок і попереджень;
- npm run format:check — All matched files use Prettier code style!;
- npm run build — ✓ built, без помилок.

3. Вимірювання

Обидві таблиці заповнено в `MEASUREMENTS.md`. Нижче вони наведені повністю.

Які компоненти рендеряться, коли бариста відмічає напій:

| Компонент        | Після §4.4 | Після §4.5 |
| ---------------- | ---------- | ---------- |
| `App`            | так        | ні         |
| `QueueProvider`  | —          | так        |
| `OrderComposer`  | так        | ні         |
| `HistoryButtons` | так        | так        |
| `OrderDetails`   | так        | так        |
| `OrderBoard`     | так        | так        |
| `OrderColumn`    | так        | так        |
| `OrderCard`      | так        | так        |

Які компоненти рендеряться, коли бариста відкриває «Деталі»:

| Компонент        | Після §4.5 | Після §4.6 |
| ---------------- | ---------- | ---------- |
| `App`            | так        | ні         |
| `QueueProvider`  | так        | ні         |
| `QueuePanel`     | —          | так        |
| `OrderComposer`  | так        | ні         |
| `HistoryButtons` | так        | так        |
| `OrderDetails`   | так        | так        |
| `OrderBoard`     | так        | так        |
| `OrderColumn`    | так        | так        |
| `OrderCard`      | так        | так        |

4. Що змінилося в кожному challenge

§4.3. Картки колонки через children
`OrderColumn` тепер отримує лише `title`, `count` і `children`: показує заголовок із кількістю та вставляє готові елементи списку в `<ul className="cards">`, а коли `count === 0` — «Порожньо». `OrderBoard` сам вибирає замовлення кожної колонки через `selectColumn` і рендерить усередині колонки `<li key={order.id}><OrderCard … /></li>`, тому `OrderColumn` більше не отримує `dispatch` і `onOpen`; кількість передається окремим пропом `count`.

§4.4. Черга й dispatch через контекст
У `src/model/queueContext.js` створено `QueueContext` зі значенням `{ queue, canUndo, canRedo }` і `QueueDispatchContext` зі значенням `dispatch` (обидва через `createContext(null)`). `App` обгортає сторінку провайдерами обох контекстів, а `OrderBoard`, `OrderCard` і форма перейменування в `OrderDetails` читають потрібний контекст через `use(…)`; черга й `dispatch` більше не передаються їм пропсами.

§4.5. Провайдер черги й хуки useQueue, useQueueDispatch
Стан черги з `useReducer(withUndo(queueReducer))` перенесено з `App` у `QueueProvider`, який обгортає `children` обома провайдерами. Хуки `useQueue` і `useQueueDispatch` читають свої контексти та кидають помилку з назвою `QueueProvider`, якщо компонент рендериться поза провайдером. `HistoryButtons`, `OrderComposer` й `OrderDetails` беруть потрібне через хуки; `OrderComposer` тепер сама створює `id` замовлення й гостя для дії `order_placed`. `App` зберігає лише `id` відкритого замовлення, тому відмітка напою на дошці більше не рендерить форму нового замовлення.

§4.6. Id відкритого замовлення в QueuePanel
Частину сторінки з чергою винесено в `QueuePanel`: він рендерить `<main className="queue">` з `HistoryButtons`, `OrderDetails` і `OrderBoard` і зберігає `id` замовлення, відкритого в «Деталях», у власному `useState`. `App` більше не викликає жодного хука — лише складає сторінку з провайдерів, шапки, форми й `QueuePanel`; відкриття чи закриття «Деталей» більше не рендерить `App`, форму й `QueueProvider`.

§4.7. Стоп-лист з окремим контекстом
`StopListProvider` зберігає масив `stopped` у `useState` і передає `{ stopped, toggle }` через окремий `StopListContext`; контейнер `StopList` читає `useStopList()` і рендерить презентаційний `StopListPanel`. `OrderComposer` вимикає кнопки напоїв зі стоп-листа, показує напис і блокує надсилання, поки в чернетці є позиція зі стоп-листа; `OrderCard` показує «Є позиції зі стоп-листа» лише для замовлень у колонках «Нові» й «Готуються». Стоп-лист не входить в історію черги, а його зміни не рендерять `HistoryButtons`.

§4.9. +2 бали: черга в сховищі Zustand
Додано залежність `zustand` у `lab-12`. `QueueProvider` створює одне сховище на кожен свій екземпляр через `createStore` і тримає його в `useState`, а через контексти передає саме сховище; у сховищі лежать історія черги й функція `dispatch`, яка обчислює нову історію через `withUndo(queueReducer)`. `useQueue` читає зі сховища `{ queue, canUndo, canRedo }` через `useStore` із селектором, обгорнутим у `useShallow` (щоб новий об'єкт не спричиняв нескінченний цикл), а `useQueueDispatch` — `dispatch`; компоненти не змінювалися. Окреме сховище на провайдер, а не на модуль, потрібне, щоб сторінки й тести не ділили одну чергу.

5. AI

Використовував AI-асистента OpenCode (модель DeepSeek V4.1 Flash Free) 17.12.2026: він допомагав писати код контекстів, провайдерів, хуків і сховища Zustand, пояснював поняття (prop drilling, композиція, контекст, колокація стану, Zustand), запускав тести, lint, format:check і build, допомагав із комітами та підготовкою цього звіту.

6. Висновок

Найскладніше було зрозуміти, чому після винесення стану в `QueueProvider` форма все ще рендерилася: доки `id` відкритого замовлення жив в `App`, зміна цього `id` рендерила весь `App` разом із формою й провайдером. Після перенесення `id` у `QueuePanel` і стоп-листа в окремий контекст стало видно, як колокація стану й поділ контекстів зменшують кількість зайвих рендерів. Окрема складність — Zustand: треба було зберегти ту саму поведінку хуків і не змінювати компоненти, тому селектор `useQueue` довелося обгорнути в `useShallow`.
