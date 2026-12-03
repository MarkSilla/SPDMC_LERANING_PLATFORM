import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import { videoCategories } from '../../data/clinic'
import { detectMediaLink } from '../../utils/mediaLink'

const emptyVideo = {
  title: '',
  description: '',
  category: '',
  videoUrl: '',
  thumbnailUrl: '',
  orientation: 'portrait',
  published: false,
}

export default function StaffVideoEditPage() {
  const user = JSON.parse(localStorage.getItem('spdmc-user') || 'null')
  const { id } = useParams()
  const navigate = useNavigate()
  const [video, setVideo] = useState(emptyVideo)
  const [categories, setCategories] = useState(videoCategories)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    api
      .get('/categories')
      .then((response) => {
        if (response.data.categories?.length) {
          setCategories(response.data.categories.map((category) => category.name))
        }
      })
      .catch(() => {})

    api
      .get(`/admin/videos/${id}`)
      .then((response) => {
        const { title, description, category, videoUrl, thumbnailUrl, orientation, published } =
          response.data.video
        setVideo({
          title: title || '',
          description: description || '',
          category: category || '',
          videoUrl: videoUrl || '',
          thumbnailUrl: thumbnailUrl || '',
          orientation: orientation || 'portrait',
          published: Boolean(published),
        })
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Could not load this video.')
      })
      .finally(() => setLoading(false))
  }, [id])

  if (user?.role !== 'admin') return <Navigate to="/staff/login" replace />

  const update = (event) => {
    const { name, value, checked, type } = event.target
    setVideo((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (detectMediaLink(video.videoUrl).provider === 'invalid') {
      setError('Enter a valid YouTube, Facebook, or direct video link.')
      return
    }

    setSaving(true)
    try {
      await api.patch(`/admin/videos/${id}`, video)
      navigate('/staff')
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save your changes.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="staff-page">
      <Link className="staff-back" to="/staff">
        ← Back to staff dashboard
      </Link>
      <header className="staff-page-heading">
        <span className="staff-eyebrow">SPDMC STAFF PORTAL</span>
        <h1>Edit video post</h1>
        <p>Update the video details, source, layout, or publishing status.</p>
      </header>

      {loading ? (
        <p>Loading video…</p>
      ) : error && !video.title ? (
        <div className="staff-error" role="alert">
          {error} <Link to="/staff">Return to dashboard</Link>
        </div>
      ) : (
        <form className="staff-editor" onSubmit={submit}>
          {error && (
            <div className="staff-error" role="alert">
              {error}
            </div>
          )}
          <label>
            Video title
            <input
              name="title"
              maxLength="160"
              required
              value={video.title}
              onChange={update}
            />
          </label>
          <label>
            Description
            <textarea
              name="description"
              maxLength="5000"
              required
              rows="5"
              value={video.description}
              onChange={update}
            />
          </label>
          <label>
            Category
            <select name="category" required value={video.category} onChange={update}>
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
          <label>
            Video link
            <input
              type="url"
              name="videoUrl"
              required
              value={video.videoUrl}
              onChange={update}
            />
            <small>Paste a YouTube, Facebook, or direct video link to replace the current source.</small>
          </label>
          <label>
            Thumbnail URL
            <input
              type="url"
              name="thumbnailUrl"
              value={video.thumbnailUrl}
              onChange={update}
              placeholder="Optional image link"
            />
          </label>
          <label>
            Video layout
            <select name="orientation" value={video.orientation} onChange={update}>
              <option value="auto">Auto detect when available</option>
              <option value="landscape">Landscape (wide)</option>
              <option value="portrait">Portrait (vertical)</option>
            </select>
          </label>
          <label className="staff-publish-toggle">
            <input
              type="checkbox"
              name="published"
              checked={video.published}
              onChange={update}
            />{' '}
            Published on the public website
          </label>
          <div className="staff-form-actions">
            <Link className="staff-cancel" to="/staff">
              Cancel
            </Link>
            <button disabled={saving} type="submit">
              {saving ? 'Saving changes…' : 'Save changes'}
            </button>
          </div>
        </form>
      )}
    </main>
  )
}
