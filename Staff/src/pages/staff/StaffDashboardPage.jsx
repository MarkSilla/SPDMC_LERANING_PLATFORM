import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../../api/client'

export default function StaffDashboardPage() {
  const user = JSON.parse(localStorage.getItem('spdmc-user') || 'null')
  const [data, setData] = useState({
    videos: [],
    stats: { totalVideos: 0, totalViews: 0, categories: 0 },
  })
  const [error, setError] = useState('')
  const load = () =>
    api
      .get('/admin/dashboard')
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Unable to load the staff dashboard.'))
  useEffect(() => {
    if (user?.role === 'admin') load()
  }, [])
  if (user?.role !== 'admin') return <Navigate to="/staff/login" replace />
  const togglePublish = async (video) => {
    try {
      await api.patch(`/admin/videos/${video._id}`, { published: !video.published })
      load()
    } catch {
      setError('Could not update publishing status.')
    }
  }
  const remove = async (video) => {
    if (!window.confirm(`Delete “${video.title}”?`)) return
    try {
      await api.delete(`/admin/videos/${video._id}`)
      load()
    } catch {
      setError('Could not delete this video.')
    }
  }
  return (
    <main className="staff-page">
      <div className="staff-dashboard-top">
        <div>
          <span className="staff-eyebrow">SPDMC STAFF PORTAL</span>
          <h1>Video dashboard</h1>
          <p>Welcome, {user.name}. Manage your clinic’s learning library.</p>
        </div>
      </div>
      {error && <div className="staff-error">{error}</div>}
      <section className="staff-stats">
        <article>
          <span>Published videos</span>
          <b>{data.stats.totalVideos}</b>
        </article>
        <article>
          <span>Total views</span>
          <b>{(data.stats.totalViews || 0).toLocaleString()}</b>
        </article>
        <article>
          <span>Categories</span>
          <b>{data.stats.categories}</b>
        </article>
      </section>
      <section className="staff-video-section">
        <div className="staff-section-heading">
          <div>
            <h2>Your videos</h2>
            <p>Keep your health education up to date.</p>
          </div>
          <Link className="staff-add-button" to="/staff/videos/new">
            ＋ Upload video
          </Link>
        </div>
        {data.videos.length ? (
          <div className="staff-video-list">
            {data.videos.map((video) => (
              <article className="staff-video-row" key={video._id}>
                <div className="staff-video-details">
                  <b>{video.title}</b>
                  <span>
                    {video.category} · {(video.views || 0).toLocaleString()} views
                  </span>
                </div>
                <span className={`staff-status ${video.published ? 'published' : ''}`}>
                  {video.published ? 'Published' : 'Draft'}
                </span>
                <button onClick={() => togglePublish(video)}>
                  {video.published ? 'Unpublish' : 'Publish'}
                </button>
                <button className="staff-delete" onClick={() => remove(video)}>
                  Delete
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="staff-empty">
            <b>Your video library is ready</b>
            <p>Upload a video or paste a public link to share the first lesson.</p>
            <Link to="/staff/videos/new">Add your first video →</Link>
          </div>
        )}
      </section>
    </main>
  )
}
