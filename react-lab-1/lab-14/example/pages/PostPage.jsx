import { Link, useParams } from 'react-router'
import { useApi } from '../useApi.js'
import Comments from './Comments.jsx'

// Публікація з коментарями. Сторінка та сама в кожній вкладці; дані дає
// хук обраної вкладки (../useApi.js).
export default function PostPage() {
  const { postId } = useParams()
  const { usePost } = useApi()
  const post = usePost(postId)

  if (post.isPending) return <p className="loading">Завантаження…</p>
  if (post.isError) return <h1>{post.error.message}</h1>

  return (
    <article>
      <h1>{post.data.title}</h1>
      <p>{post.data.text}</p>
      <Comments postId={postId} />
      <Link to="/">Усі публікації</Link>
    </article>
  )
}
