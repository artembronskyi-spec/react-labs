import { setupWorker } from 'msw/browser'
import { http, HttpResponse } from 'msw/http'
import { delay } from 'msw/utils/delay'
import { getControls } from '../server/controls.js'
import { posts } from './posts.js'

// Навчальний сервер блогу: так само, як server/ кінотеатру, Mock Service
// Worker у браузері відповідає на запити до /api (README.md). Публікації —
// з posts.js, коментарі зберігаються в localStorage під ключем
// blog-server-comments. Панель під блогом перемикає затримку й помилки.
const KEY = 'blog-server-comments'
const firstComments = [
  {
    id: 'c1',
    postId: 'client-routing',
    text: 'Тепер зрозуміло, чому сторінка не блимає під час переходу.',
  },
]

function readComments() {
  return JSON.parse(localStorage.getItem(KEY)) ?? firstComments
}

// Як і сервер кінотеатру: чекає, а потім зважає на перемикачі панелі.
function handle(method, path, resolver) {
  return http[method](path, async (info) => {
    const controls = getControls()
    await (controls.delay === 'uneven'
      ? delay(500 + Math.random() * 2500)
      : delay())
    if (controls.requests === 'error500')
      return HttpResponse.json(
        { message: 'Внутрішня помилка сервера' },
        { status: 500 },
      )
    if (controls.requests === 'offline') return HttpResponse.error()
    return resolver(info)
  })
}

function notFound() {
  return HttpResponse.json(
    { message: 'Публікацію не знайдено' },
    { status: 404 },
  )
}

const handlers = [
  handle('get', '/api/posts', () =>
    HttpResponse.json(posts.map(({ id, title }) => ({ id, title }))),
  ),

  handle('get', '/api/posts/:postId', ({ params }) => {
    const post = posts.find((item) => item.id === params.postId)
    return post ? HttpResponse.json(post) : notFound()
  }),

  handle('get', '/api/posts/:postId/comments', ({ params }) =>
    HttpResponse.json(
      readComments().filter((comment) => comment.postId === params.postId),
    ),
  ),

  // Тіло: { text }.
  handle('post', '/api/posts/:postId/comments', async ({ params, request }) => {
    if (!posts.some((item) => item.id === params.postId)) return notFound()
    const body = await request.json().catch(() => null)
    const text = body?.text?.trim()
    if (!text)
      return HttpResponse.json(
        { message: 'Напишіть коментар' },
        { status: 400 },
      )
    const comment = { id: `c${Date.now()}`, postId: params.postId, text }
    localStorage.setItem(KEY, JSON.stringify([...readComments(), comment]))
    return HttpResponse.json(comment, { status: 201 })
  }),
]

const worker = setupWorker(...handlers)

export function startServer() {
  return worker.start({
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    onUnhandledFrame: 'bypass',
  })
}
