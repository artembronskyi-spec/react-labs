import { setupServer } from 'msw/node'
import { handlers } from '../server/handlers'

// Навчальний сервер у тестах: ті самі обробники, що й у браузері
// (server/handlers.ts), але через msw/node, який перехоплює запити fetch у
// Node.js. setup.ts вмикає його перед тестами. Тест може замінити відповідь
// на якийсь запит через server.use(…); після тесту заміни скасовуються.
export const server = setupServer(...handlers)
