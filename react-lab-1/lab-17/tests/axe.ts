import axe from 'axe-core'
import { expect } from 'vitest'

// Перевіряє відрендерений DOM бібліотекою axe-core і провалює тест, якщо
// axe знайшов порушення доступності. Повідомлення називає правило, його
// опис англійською й HTML елемента, наприклад:
//
//   listitem: <li> elements must be contained in a <ul> or <ol>
//     <li class="book-card">…
//
// Тест чекає на результат: await expectNoAxeViolations(container).
//
// jsdom не рахує розмітку сторінки: розмірів, кольорів і положення
// елементів у ньому немає. Тому правила, яким вони потрібні (контраст
// кольорів, розмір цілі для натискання), axe тут не перевіряє, і їх треба
// перевіряти в браузері.
export async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  })
  const violations = results.violations.flatMap((violation) =>
    violation.nodes.map(
      (node) => `${violation.id}: ${violation.help}\n  ${node.html}`,
    ),
  )
  expect(violations, 'axe знайшов порушення доступності').toEqual([])
}
