import AccountLayout from '../routes/account/AccountLayout.jsx'
import ProfilePage from '../routes/account/ProfilePage.jsx'
import LoginPage from '../routes/login/LoginPage.jsx'
import MoviePage from '../routes/movie/MoviePage.jsx'
import MoviesPage from '../routes/movies/MoviesPage.jsx'
import SchedulePage from '../routes/schedule/SchedulePage.jsx'
import HydrateFallback from '../shared/components/HydrateFallback.jsx'
import NotFoundPage from '../shared/components/NotFoundPage.jsx'
import {
  bookingAction,
  bookingLoader,
  inLoaderTab,
  movieLoader,
  moviesLoader,
  scheduleLoader,
  ticketsLoader,
} from '../shared/api/loaders.js'
import { guestOnly, requireUser } from './authMiddleware.js'
import RootLayout from './RootLayout.jsx'

// Маршрути сайту: масив об'єктів маршрутів React Router, з якого
// App.jsx створює роутер. Сторінки — компоненти в `Component`, тож цей
// файл обходиться без JSX.
export const routes = [
  {
    path: '/',
    Component: RootLayout,
    HydrateFallback,
    children: [
      {
        index: true,
        loader: inLoaderTab(moviesLoader),
        Component: MoviesPage,
      },
      {
        path: 'movies/:movieId',
        loader: inLoaderTab(movieLoader),
        Component: MoviePage,
      },
      {
        path: 'schedule',
        loader: inLoaderTab(scheduleLoader),
        Component: SchedulePage,
      },
      { path: 'login', middleware: [guestOnly], Component: LoginPage },
      {
        // Маршрут без path: лише middleware для всіх дочірніх сторінок.
        middleware: [requireUser],
        children: [
          {
            path: 'booking/:sessionId',
            loader: inLoaderTab(bookingLoader),
            action: bookingAction,
            lazy: {
              Component: async () =>
                (await import('../routes/booking/BookingPage.jsx')).default,
            },
          },
          {
            path: 'account',
            Component: AccountLayout,
            children: [
              { index: true, Component: ProfilePage },
              {
                path: 'tickets',
                loader: inLoaderTab(ticketsLoader),
                lazy: {
                  Component: async () =>
                    (await import('../routes/account/TicketsPage.jsx')).default,
                },
              },
            ],
          },
        ],
      },
      { path: '*', Component: NotFoundPage },
    ],
  },
]
