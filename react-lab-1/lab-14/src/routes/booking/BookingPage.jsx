import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { useApi } from '../../shared/api/useApi.js'
import { useUser } from '../../shared/auth/session.js'
import Loading from '../../shared/components/Loading.jsx'
import LoadError from '../../shared/components/LoadError.jsx'
import NotFoundPage from '../../shared/components/NotFoundPage.jsx'
import { formatDateTime, plural } from '../../shared/utils/format.js'
import SeatMap from './SeatMap.jsx'

// Бронювання місць на сеанс: id сеансу — з адреси сторінки, схема зали й
// зайняті місця — з сервера. Після бронювання сторінка переходить у «Мої
// квитки». Якщо обране місце тим часом зайняв інший глядач (відповідь 409),
// сторінка знімає вибір місць; оновити карту залу — справа хука useBooking.
export default function BookingPage() {
  const { sessionId } = useParams()
  const navigate = useNavigate()
  const user = useUser()
  const { useBooking } = useApi()
  const { session, book } = useBooking(sessionId)
  const [chosen, setChosen] = useState([])

  if (session.isPending) return <Loading />
  if (session.isError) {
    return session.error.status === 404 ? (
      <NotFoundPage title="Сеанс не знайдено" />
    ) : (
      <LoadError error={session.error} onRetry={session.refetch} />
    )
  }
  const { data } = session

  function handleToggle(row, seat) {
    setChosen((places) =>
      places.some((place) => place.row === row && place.seat === seat)
        ? places.filter((place) => place.row !== row || place.seat !== seat)
        : [...places, { row, seat }],
    )
  }

  function handleBook() {
    book.mutate(chosen, {
      onSuccess: () => navigate('/account/tickets'),
      onError: (error) => {
        if (error.status === 409) setChosen([])
      },
    })
  }

  return (
    <section className="booking">
      <h1>Бронювання: {data.movieTitle}</h1>
      <p className="lead">
        {formatDateTime(data.startsAt)} · {data.hall} · {data.price} грн за
        місце
      </p>
      <SeatMap
        hall={{ rows: data.rows, seats: data.seats }}
        taken={new Set(data.taken)}
        chosen={chosen}
        onToggle={handleToggle}
      />
      {book.isError && (
        <p className="form-error" role="alert">
          {book.error.message}
        </p>
      )}
      <div className="booking-summary">
        <p aria-live="polite">
          {chosen.length === 0
            ? 'Оберіть місця на схемі зали.'
            : `Обрано ${chosen.length} ${plural(chosen.length, ['місце', 'місця', 'місць'])} · ${chosen.length * data.price} грн`}
        </p>
        <button
          type="button"
          className="button"
          disabled={!user || chosen.length === 0 || book.isPending}
          onClick={handleBook}
        >
          {book.isPending ? 'Бронюємо…' : 'Забронювати'}
        </button>
      </div>
    </section>
  )
}
