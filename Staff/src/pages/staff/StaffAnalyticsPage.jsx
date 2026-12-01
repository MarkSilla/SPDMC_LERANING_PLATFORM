import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../../api/client'

export default function StaffAnalyticsPage() {
  const user = JSON.parse(localStorage.getItem('spdmc-user') || 'null')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user?.role !== 'admin') return
    api
      .get('/admin/dashboard')
      .then((response) => setData(response.data))
      .catch((requestError) =>
        setError(requestError.response?.data?.message || 'Unable to load analytics.'),
      )
  }, [])

  const videos = data?.videos || []
  const publishedVideos = videos.filter((video) => video.published)
  const totalViews = data?.stats?.totalViews || 0
  const averageViews = publishedVideos.length ? Math.round(totalViews / publishedVideos.length) : 0

  const categories = useMemo(() => {
    const summary = publishedVideos.reduce((result, video) => {
      const name = video.category || 'Uncategorized'
      result[name] ||= { name, videos: 0, views: 0 }
      result[name].videos += 1
      result[name].views += video.views || 0
      return result
    }, {})
    return Object.values(summary).sort((a, b) => b.views - a.views)
  }, [data])

  const topVideos = [...publishedVideos].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 5)
  const highestCategoryViews = Math.max(...categories.map((category) => category.views), 0)

  if (user?.role !== 'admin') return <Navigate to="/staff/login" replace />

  return (
    <main className="staff-page staff-analytics-page">
      <header className="staff-page-heading staff-analytics-heading">
        <div>
          <span className="staff-eyebrow">SPDMC STAFF PORTAL</span>
          <h1>Analytics</h1>
          <p>Review video reach and which learning topics viewers watch most.</p>
        </div>
        <Link className="staff-add-button" to="/staff/videos/new">
          Upload video
        </Link>
      </header>

      {error && (
        <div className="staff-error" role="alert">
          {error}
        </div>
      )}
      {!data && !error && <p className="staff-analytics-loading">Loading analytics…</p>}

      {data && (
        <>
          <section className="staff-stats staff-stats-4" aria-label="Video summary">
            <article>
              <span>Published videos</span>
              <b>{publishedVideos.length}</b>
            </article>
            <article>
              <span>Total views</span>
              <b>{totalViews.toLocaleString()}</b>
            </article>
            <article>
              <span>Categories used</span>
              <b>{categories.length}</b>
            </article>
            <article>
              <span>Average views per video</span>
              <b>{averageViews.toLocaleString()}</b>
            </article>
          </section>

          <section className="staff-analytics-panel">
            <div className="staff-section-heading">
              <div>
                <h2>Views by category</h2>
                <p>Lifetime views recorded for published videos.</p>
              </div>
            </div>
            {categories.length ? (
              <div className="staff-category-chart">
                {categories.map((category) => (
                  <div className="staff-category-row" key={category.name}>
                    <div className="staff-category-label">
                      <b>{category.name}</b>
                      <span>
                        {category.videos} {category.videos === 1 ? 'video' : 'videos'} ·{' '}
                        {category.views.toLocaleString()} views
                      </span>
                    </div>
                    <div
                      className="staff-category-track"
                      role="img"
                      aria-label={`${category.name}: ${category.views.toLocaleString()} views`}
                    >
                      <span
                        style={{
                          width: highestCategoryViews
                            ? `${Math.max((category.views / highestCategoryViews) * 100, 3)}%`
                            : '0%',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="staff-analytics-empty">
                Publish videos to see category analytics here.
              </p>
            )}
          </section>

          <section className="staff-analytics-panel">
            <div className="staff-section-heading">
              <div>
                <h2>Most viewed videos</h2>
                <p>Top published videos by lifetime views.</p>
              </div>
              <Link to="/staff">Manage videos</Link>
            </div>
            {topVideos.length ? (
              <ol className="staff-top-videos">
                {topVideos.map((video) => (
                  <li key={video._id}>
                    <span className="staff-video-rank" aria-hidden="true" />
                    <div>
                      <b>{video.title}</b>
                      <small>{video.category}</small>
                    </div>
                    <strong>{(video.views || 0).toLocaleString()} views</strong>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="staff-analytics-empty">No published videos to rank yet.</p>
            )}
          </section>
        </>
      )}
    </main>
  )
}
