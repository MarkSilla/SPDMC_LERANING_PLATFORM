import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import axios from 'axios'
import { videoCategories } from '../../data/clinic'
import MediaSourceField from '../../components/staff/MediaSourceField'
import { detectMediaLink } from '../../utils/mediaLink'

export default function StaffVideoUploadPage() {
  const user = JSON.parse(localStorage.getItem('spdmc-user') || 'null')
  const navigate = useNavigate()
  const [categories, setCategories] = useState(videoCategories)
  const [source, setSource] = useState('')
  const [file, setFile] = useState(null)
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    orientation: 'auto',
    published: false,
  })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    api
      .get('/categories')
      .then((r) => {
        if (r.data.categories?.length) setCategories(r.data.categories.map((c) => c.name))
      })
      .catch(() => {})
  }, [])
  if (user?.role !== 'admin') return <Navigate to="/staff/login" replace />
  const update = (e) =>
    setForm((current) => ({
      ...current,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value,
    }))
  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!file && detectMediaLink(source).provider === 'invalid')
      return setError(
        'Add a valid YouTube, Facebook, or direct video link, or choose a video file.',
      )
    if (file && file.size > 200 * 1024 * 1024)
      return setError('The maximum video file size is 200 MB.')
    setSaving(true)
    try {
      if (file) {
        const { data: signature } = await api.post('/admin/videos/upload-signature')
        const payload = new FormData()
        payload.append('file', file)
        payload.append('api_key', signature.apiKey)
        payload.append('timestamp', String(signature.timestamp))
        payload.append('folder', signature.folder)
        payload.append('signature', signature.signature)

        const { data: uploaded } = await axios.post(
          `https://api.cloudinary.com/v1_1/${signature.cloudName}/video/upload`,
          payload,
          { timeout: 180000 },
        )
        await api.post('/admin/videos', {
          ...form,
          videoUrl: uploaded.secure_url,
        })
      } else await api.post('/admin/videos', { ...form, videoUrl: source.trim() })
      navigate('/staff')
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error?.message ||
          'Could not upload this video. Check the link and try again.',
      )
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
        <h1>Share a learning video</h1>
        <p>Upload a clinic video or paste a YouTube or public Facebook link.</p>
      </header>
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
            value={form.title}
            onChange={update}
            placeholder="Give your video a clear title"
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            maxLength="5000"
            required
            rows="5"
            value={form.description}
            onChange={update}
            placeholder="What will viewers learn?"
          />
        </label>
        <label>
          Category
          <select name="category" required value={form.category} onChange={update}>
            <option value="">Choose a category</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          Video layout
          <select name="orientation" value={form.orientation} onChange={update}>
            <option value="auto">Auto detect when available</option>
            <option value="landscape">Landscape (wide)</option>
            <option value="portrait">Portrait (vertical)</option>
          </select>
          <small>
            Facebook does not share reliable video dimensions. Choose Portrait or Landscape
            when Auto does not match the original video.
          </small>
        </label>
        <fieldset className="media-source-group">
          <legend>Video source</legend>
          <p>
            Use the same field for a video file or a link. We’ll detect the source automatically.
          </p>
          <MediaSourceField
            value={source}
            onChange={setSource}
            file={file}
            onFileChange={setFile}
          />
        </fieldset>
        <label className="staff-publish-toggle">
          <input type="checkbox" name="published" checked={form.published} onChange={update} />{' '}
          Publish this video as soon as it’s saved
        </label>
        <div className="staff-form-actions">
          <Link className="staff-cancel" to="/staff">
            Cancel
          </Link>
          <button disabled={saving} type="submit">
            {saving ? 'Saving video…' : 'Save video'}
          </button>
        </div>
      </form>
    </main>
  )
}
