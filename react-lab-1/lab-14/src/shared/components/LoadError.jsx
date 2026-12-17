// Помилка завантаження даних: повідомлення error.message і кнопка
// «Спробувати ще», яка викликає onRetry, щоб завантажити дані знову.
export default function LoadError({ error, onRetry }) {
  return (
    <div className="load-error" role="alert">
      <p>Не вдалося завантажити дані.</p>
      <p>{error.message}</p>
      <button
        type="button"
        className="button secondary"
        onClick={() => onRetry()}
      >
        Спробувати ще
      </button>
    </div>
  )
}
