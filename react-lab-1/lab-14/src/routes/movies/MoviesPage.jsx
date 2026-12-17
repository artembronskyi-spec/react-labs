import { Link } from 'react-router'
import { useApi } from '../../shared/api/useApi.js'
import Loading from '../../shared/components/Loading.jsx'
import LoadError from '../../shared/components/LoadError.jsx'
import Poster from '../../shared/components/Poster.jsx'

export default function MoviesPage() {
  const { useMovies } = useApi()
  const movies = useMovies()

  return (
    <>
      <h1>Афіша</h1>
      <p className="lead">Фільми цього тижня. Сеанси — на сторінці фільму.</p>
      {movies.isPending ? (
        <Loading />
      ) : movies.isError ? (
        <LoadError error={movies.error} onRetry={movies.refetch} />
      ) : (
        <ul className="movie-grid">
          {movies.data.map((movie) => (
            <li key={movie.id} className="movie-card">
              <Poster movie={movie} />
              <h2>
                <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
              </h2>
              <p>
                {movie.year} · {movie.director}
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
