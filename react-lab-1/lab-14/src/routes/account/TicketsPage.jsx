import { Link } from 'react-router'
import { useApi } from '../../shared/api/useApi.js'
import Loading from '../../shared/components/Loading.jsx'
import LoadError from '../../shared/components/LoadError.jsx'
import { formatDateTime } from '../../shared/utils/format.js'
import QrCode from './QrCode.jsx'

// «Мої квитки»: квитки користувача з сервера, кожен з QR-кодом для входу
// в залу.
export default function TicketsPage() {
  const { useTickets } = useApi()
  const tickets = useTickets()

  return (
    <section>
      <h2>Мої квитки</h2>
      {tickets.isPending ? (
        <Loading />
      ) : tickets.isError ? (
        <LoadError error={tickets.error} onRetry={tickets.refetch} />
      ) : tickets.data.length === 0 ? (
        <p>
          Квитків поки немає. Оберіть сеанс у{' '}
          <Link to="/schedule">розкладі</Link>.
        </p>
      ) : (
        <ul className="ticket-list">
          {tickets.data.map((ticket) => {
            const place = `Ряд ${ticket.row}, місце ${ticket.seat}`
            return (
              <li key={ticket.id} className="ticket">
                <div>
                  <h3>{ticket.movieTitle}</h3>
                  <p>{formatDateTime(ticket.startsAt)}</p>
                  <p>{ticket.hall}</p>
                  <p className="place">{place}</p>
                </div>
                <QrCode
                  value={`KINO-${ticket.id}`}
                  label={`QR-код квитка: ${ticket.movieTitle}, ${place.toLowerCase()}`}
                />
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
