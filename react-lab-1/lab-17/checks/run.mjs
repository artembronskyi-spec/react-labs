// npm run check:tests: чи помічають ваші тести помилки в коді.
//
// Спершу ваші тести (Vitest-проєкт student, файли *.test.* у src/)
// запускаються на справжньому коді й мають пройти. Потім — на кожній
// зламаній версії з checks/broken/N/: це копія одного файлу застосунку з
// однією помилкою. Vite підміняє нею справжній файл (плагін brokenVersion у
// vite.config.ts). Зламану версію «спіймано», якщо хоча б один тест на ній
// провалився.

import { spawn } from 'node:child_process'
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { availableParallelism, tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const labRoot = fileURLToPath(new URL('..', import.meta.url))
const brokenRoot = join(labRoot, 'checks', 'broken')

// Чотири файли тестів із Завдання 1. Розширення — будь-яке з чотирьох: .js і
// .jsx до переходу на TypeScript, .ts і .tsx після.
const required = [
  'src/filterBooks.test',
  'src/components/BookCard.test',
  'src/components/SuggestionForm.test',
  'src/App.test',
]
const extensions = ['.js', '.jsx', '.ts', '.tsx']

const missing = required.filter(
  (file) => !extensions.some((ext) => existsSync(join(labRoot, file + ext))),
)
if (missing.length > 0) {
  console.log('Не знайдено файлів тестів:')
  for (const file of missing) {
    console.log(`  ${file}.js(x) або ${file}.ts(x)`)
  }
  process.exit(1)
}

const require = createRequire(import.meta.url)
const vitest = join(
  dirname(require.resolve('vitest/package.json')),
  'vitest.mjs',
)
const reports = mkdtempSync(join(tmpdir(), 'lab-17-check-'))

// Запускає тести проєкту student; broken — номер зламаної версії або ''.
// Повертає { passed, total }: чи пройшли всі тести і скільки їх було.
function runTests(broken) {
  const report = join(reports, `${broken || 'real'}.json`)
  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [
        vitest,
        'run',
        '--project',
        'student',
        '--reporter=json',
        `--outputFile=${report}`,
      ],
      {
        cwd: labRoot,
        env: { ...process.env, BROKEN: broken },
        stdio: 'ignore',
      },
    )
    child.on('close', (code) => {
      let total = 0
      if (existsSync(report)) {
        total = JSON.parse(readFileSync(report, 'utf8')).numTotalTests
      }
      resolve({ passed: code === 0, total })
    })
  })
}

// Запускає task для кожного елемента items, не більше limit одночасно, і
// повертає результати в тому самому порядку.
async function mapLimited(items, limit, task) {
  const results = []
  let next = 0
  async function worker() {
    while (next < items.length) {
      const index = next++
      results[index] = await task(items[index])
    }
  }
  await Promise.all(Array.from({ length: limit }, worker))
  return results
}

try {
  const real = await runTests('')
  if (!real.passed || real.total === 0) {
    console.log('Справжній код: тести не проходять.')
    console.log(
      'Тести мають проходити на справжньому коді: запустіть npm test.',
    )
    process.exitCode = 1
  } else {
    console.log(`Справжній код: тести проходять (${real.total})`)

    const versions = readdirSync(brokenRoot)
      .filter((name) => /^\d+$/.test(name))
      .sort((a, b) => Number(a) - Number(b))
    const limit = Math.max(1, Math.min(4, availableParallelism() - 1))
    const results = await mapLimited(versions, limit, runTests)

    let caught = 0
    versions.forEach((version, index) => {
      const meta = JSON.parse(
        readFileSync(join(brokenRoot, version, 'meta.json'), 'utf8'),
      )
      if (results[index].passed) {
        console.log(
          `Зламана версія ${version} (${meta.title}): НЕ спіймана — допишіть тест, який її помітить`,
        )
      } else {
        caught++
        console.log(`Зламана версія ${version} (${meta.title}): спіймана`)
      }
    })
    console.log(`Спіймано ${caught} з ${versions.length}.`)
    if (caught < versions.length) {
      process.exitCode = 1
    }
  }
} finally {
  rmSync(reports, { recursive: true, force: true })
}
