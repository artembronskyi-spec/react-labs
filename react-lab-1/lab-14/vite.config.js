import react from '@vitejs/plugin-react'
import { msw } from 'msw/vite'
import { defineConfig } from 'vite'
import { configDefaults } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // msw/vite віддає скрипт навчального сервера /mockServiceWorker.js у
  // npm run dev і npm run example і кладе його в dist/ під час збірки.
  // 'worker-only': плагін лише віддає скрипт, а запускає сервер
  // server/browser.js.
  plugins: [react(), msw({ mode: 'worker-only' })],
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.js',
    // Дві групи тестів: main — тести основної частини, §4.4–4.7 і ЛР-13
    // (npm test), loader — тести вкладки React Router з §4.9
    // (npm run test:loader).
    projects: [
      {
        extends: true,
        test: {
          name: 'main',
          exclude: [...configDefaults.exclude, 'tests/loader.test.jsx'],
        },
      },
      {
        extends: true,
        test: { name: 'loader', include: ['tests/loader.test.jsx'] },
      },
    ],
  },
})
