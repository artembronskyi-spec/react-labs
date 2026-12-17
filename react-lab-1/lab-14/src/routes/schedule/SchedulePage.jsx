import { Link, useSearchParams } from 'react-router'
import { useApi } from '../../shared/api/useApi.js'
import Loading from '../../shared/components/Loading.jsx'
import LoadError from '../../shared/components/LoadError.jsx'
import {
  formatDateTime,
  formatDay,
  formatTime,
} from '../../shared/utils/format.js'
import { chosenDay, days } from './days.js'

// «Розклад»: сеанси одного дня. День — з адреси (?day=2026-12-08); без
// нього або з днем, якого немає в days.js, — перший день, тож /schedule і
// /schedule?day=2026-12-08 показують те саме.
export default function SchedulePage() {
  const [searchParams] = useSearchParams()
  const day = chosenDay(searchParams)
  const { useDaySessions } = useApi()
  const sessions = useDaySessions(day)

  return (
    <>
      <h1>Розклад</h1>
      <nav aria-label="Дні розкладу">
        <ul className="day-nav">
          {days.map((item) => (
            <li key={item}>
              <Link
                to={`?day=${item}`}
                aria-current={item === day ? 'page' : undefined}
              >
                {formatDay(item)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <section className="schedule-day">
        <h2>{formatDay(day)}</h2>
        {sessions.isPending ? (
          <Loading />
        ) : sessions.isError ? (
          <LoadError error={sessions.error} onRetry={sessions.refetch} />
        ) : (
          <ul className="schedule-list">
            {sessions.data.map((session) => (
              <li key={session.id}>
                <span className="time">{formatTime(session.startsAt)}</span>
                <Link to={`/movies/${session.movieId}`}>
                  {session.movieTitle}
                </Link>
                <span className="hall">
                  {session.hall} ·{' '}
                  <span className="free">{`Вільних місць: ${session.free}`}</span>
                </span>
                <Link
                  className="button small"
                  to={`/booking/${session.id}`}
                  aria-label={`Обрати місця: ${session.movieTitle}, ${formatDateTime(session.startsAt)}`}
                >
                  Обрати місця
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
