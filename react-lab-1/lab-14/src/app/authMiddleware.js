import { redirect } from 'react-router'
import { getUser } from '../shared/auth/session.js'
import { safeRedirect } from '../shared/utils/safeRedirect.js'

// Middleware захищених маршрутів.

// Пропускає далі лише користувача, який увійшов. Гостя відправляє на
// /login?redirectTo=…, де redirectTo — шлях і query адреси, яку він
// відкривав, наприклад /booking/s2?from=schedule&row=3.
export function requireUser({ request }) {
  if (!getUser()) {
    const { pathname, search } = new URL(request.url)
    const params = new URLSearchParams({ redirectTo: pathname + search })
    throw redirect(`/login?${params}`)
  }
}

// Пропускає на «Вхід» лише гостя. Користувача, який уже ввійшов, відправляє
// на адресу з redirectTo, пропущену через safeRedirect, а без redirectTo —
// у кабінет: safeRedirect(null) повертає '/account'.
export function guestOnly({ request }) {
  if (getUser()) {
    const redirectTo = new URL(request.url).searchParams.get('redirectTo')
    throw redirect(safeRedirect(redirectTo))
  }
}
