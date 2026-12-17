import react from '@vitejs/plugin-react'
import { msw } from 'msw/vite'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { normalizePath, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

const root = normalizePath(fileURLToPath(new URL('.', import.meta.url)))

// Без цього Vitest на кожному запуску попереджає, що перевірка типів
// (проєкт types нижче) — експериментальна можливість.
process.env.VITEST_DISABLE_EXPERIMENTAL_LOG = 'true'

// Зламана версія для npm run check:tests (checks/run.mjs). Коли змінна
// середовища BROKEN містить номер N, плагін підміняє один файл застосунку
// файлом з checks/broken/N/. Який файл підмінити, каже meta.json:
// "replaces" — шлях без розширення, тому підміна працює і для BookCard.jsx,
// і для BookCard.tsx після переходу на TypeScript.
function brokenVersion(): Plugin {
  const number = process.env.BROKEN
  if (!number) {
    return { name: 'broken-version' }
  }
  const folder = `${root}checks/broken/${number}/`
  const meta: unknown = JSON.parse(readFileSync(`${folder}meta.json`, 'utf8'))
  if (
    typeof meta !== 'object' ||
    meta === null ||
    !('replaces' in meta) ||
    typeof meta.replaces !== 'string'
  ) {
    throw new Error(`${folder}meta.json: немає поля "replaces"`)
  }
  const target = `${root}${meta.replaces}`
  const file = readdirSync(folder).find((name) => name !== 'meta.json')
  if (!file) {
    throw new Error(`${folder}: немає файлу зламаної версії`)
  }
  const replacement = `${folder}${file}`

  return {
    name: 'broken-version',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      const resolved = await this.resolve(source, importer, {
        ...options,
        skipSelf: true,
      })
      if (!resolved) {
        return null
      }
      const path = normalizePath(resolved.id.split('?')[0])
      const withoutExtension = path.replace(/\.(js|jsx|ts|tsx)$/, '')
      // Без урахування регістру: у Windows буква диска буває і C:, і c:.
      return withoutExtension.toLowerCase() === target.toLowerCase()
        ? replacement
        : null
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // msw/vite віддає скрипт навчального сервера /mockServiceWorker.js у
  // npm run dev і кладе його в dist/ під час збірки. 'worker-only': плагін
  // лише віддає скрипт, а запускає сервер server/browser.ts.
  plugins: [react(), msw({ mode: 'worker-only' }), brokenVersion()],
  resolve: {
    // @/… — шлях від теки src/, наприклад '@/components/BookCard'.
    alias: { '@': `${root}src` },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    // Vitest зберігає перетворені модулі на диску й бере їх звідти під час
    // наступних запусків. Запуски зі зламаною версією цей кеш не читають і
    // не пишуть: інакше один запуск отримав би файли іншого.
    fsModuleCache: !process.env.BROKEN,
    // Чотири групи тестів. npm test запускає student і example,
    // npm run test:given — given, npm run check:tests — лише student.
    projects: [
      {
        // Ваші тести: файли *.test.* поруч із кодом у src/.
        extends: true,
        test: { name: 'student', include: ['src/**/*.test.{js,jsx,ts,tsx}'] },
      },
      {
        // Тести прикладу з §4.3.
        extends: true,
        test: { name: 'example', include: ['tests/example/**/*.test.jsx'] },
      },
      {
        // Готовий тест до Завдання 2: відповідь сервера перевіряється.
        extends: true,
        test: { name: 'given', include: ['tests/api.test.ts'] },
      },
      {
        // Готові тести типів до Завдання 2 (npm run test:types). Їх не
        // запускають: Vitest лише перевіряє типи через TypeScript з
        // налаштуваннями tsconfig.test.json.
        extends: true,
        test: {
          name: 'types',
          include: [],
          typecheck: {
            enabled: true,
            only: true,
            tsconfig: './tsconfig.test.json',
            include: ['tests/**/*.test-d.tsx'],
          },
        },
      },
    ],
  },
})
