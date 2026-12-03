import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api, setToken } from '../../api/client'
export default function AdminDashboardPage() {
  const user = JSON.parse(localStorage.getItem('spdmc-user') || 'null')
  const [v, S] = useState([])
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 })
  useEffect(() => {
    api
      .get('/admin/dashboard', { params: { page } })
      .then((r) => {
        S(r.data.videos || [])
        const nextPagination = r.data.pagination || {
          page,
          totalPages: 1,
          totalItems: 0,
        }
        setPagination(nextPagination)
        setPage(nextPagination.page)
      })
      .catch(() => {})
  }, [page])
  if (!user) return <Navigate to="/admin/login" />
  return (
    <main className="page">
      <small>SPDMC ADMIN</small>
      <h1>Video dashboard</h1>
      <Link className="button" to="/admin/videos/new">
        Add video
      </Link>
      <button
        onClick={() => {
          setToken('')
          localStorage.removeItem('spdmc-user')
          location.href = '/'
        }}
      >
        Sign out
      </button>
      {v.map((x) => (
        <article className="admin-row" key={x._id}>
          <b>{x.title}</b> · {x.category} · {x.published ? 'Published' : 'Draft'}{' '}
          <Link to={`/admin/videos/${x._id}/edit`}>Edit</Link>
        </article>
      ))}
      <nav className="admin-pagination" aria-label="Video pages">
        <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>
          Page {pagination.page} of {pagination.totalPages} · {pagination.totalItems} videos
        </span>
        <button disabled={page >= pagination.totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </nav>
    </main>
  )
}
