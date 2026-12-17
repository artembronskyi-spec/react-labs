import { useApi } from '../useApi.js'

// Коментарі під публікацією і форма нового коментаря.
export default function Comments({ postId }) {
  const { useComments } = useApi()
  const { comments, addComment } = useComments(postId)

  function handleSubmit(event) {
    event.preventDefault()
    const form = event.currentTarget
    const text = new FormData(form).get('text')
    addComment.mutate(text, { onSuccess: () => form.reset() })
  }

  return (
    <section className="comments">
      <h2>Коментарі</h2>
      {comments.isPending && <p className="loading">Завантаження…</p>}
      {comments.isError && <p>{comments.error.message}</p>}
      {comments.data && (
        <ul>
          {comments.data.map((comment) => (
            <li key={comment.id}>{comment.text}</li>
          ))}
        </ul>
      )}
      <form className="comment-form" onSubmit={handleSubmit}>
        <label>
          Новий коментар
          <textarea name="text" rows={3} required />
        </label>
        <button type="submit" disabled={addComment.isPending}>
          {addComment.isPending ? 'Надсилаємо…' : 'Надіслати'}
        </button>
        {addComment.isError && <p>{addComment.error.message}</p>}
      </form>
    </section>
  )
}
