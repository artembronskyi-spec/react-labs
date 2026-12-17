import { Link, useParams } from 'react-router'
import { useApi } from '../../shared/api/useApi.js'
import Loading from '../../shared/components/Loading.jsx'
import LoadError from '../../shared/components/LoadError.jsx'
import NotFoundPage from '../../shared/components/NotFoundPage.jsx'
import Poster from '../../shared/components/Poster.jsx'
import { formatDateTime } from '../../shared/utils/format.js'

// Сторінка фільму: id фільму — з адреси сторінки.
export default function MoviePage() {
  const { movieId } = useParams()
  const { useMovie, useMovieSessions } = useApi()
  const movie = useMovie(movieId)
  const sessions = useMovieSessions(movieId)

  if (movie.isPending) return <Loading />
  if (movie.isError) {
    return movie.error.status === 404 ? (
      <NotFoundPage title="Фільм не знайдено" />
    ) : (
      <LoadError error={movie.error} onRetry={movie.refetch} />
    )
  }
  const film = movie.data

  return (
    <article className="movie">
      <Poster movie={film} />
      <div className="movie-info">
        <h1>{film.title}</h1>
        <p className="lead">
          {film.year} · режисер {film.director}
        </p>
        <p>{film.description}</p>
        <h2>Сеанси</h2>
        {sessions.isPending ? (
          <Loading />
        ) : sessions.isError ? (
          <LoadError error={sessions.error} onRetry={sessions.refetch} />
        ) : (
          <ul className="session-list">
            {sessions.data.map((session) => (
              <li key={session.id}>
                <Link to={`/booking/${session.id}`}>
                  {formatDateTime(session.startsAt)}
                </Link>
                <span>
                  {session.hall} · {session.price} грн ·{' '}
                  <span className="free">{`Вільних місць: ${session.free}`}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}
