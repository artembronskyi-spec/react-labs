import { Link } from 'react-router'
import { useApi } from '../useApi.js'

export default function PostsPage() {
  const { usePosts } = useApi()
  const posts = usePosts()

  return (
    <>
      <h1>Публікації</h1>
      {posts.isPending && <p className="loading">Завантаження…</p>}
      {posts.isError && <p>{posts.error.message}</p>}
      {posts.data && (
        <ul>
          {posts.data.map((post) => (
            <li key={post.id}>
              <Link to={`/posts/${post.id}`}>{post.title}</Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
